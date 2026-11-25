// Gym scene 2: the action reel. Every action in the library, 2.6 s each, played at the same moment by three inked
// stickmen seen from three sides and by a tin robot (a completely different skin on the same core).
//   reel:   bunx remotion render src/index.jsx gym-actions out-gym/actions.mp4 --gl=angle      (in engine/)
//   sheet:  node tools/gym.mjs        renders one still per action and tiles them into out-gym/actions.jpg
import * as THREE from 'three';
import { matte, mapped, paint, brass, steel, canvasTex } from '../kit/toy/mat.js';
import { M, rbox, cyl, ladder, crate, signTex } from '../kit/toy/parts.js';
import { MOOD } from '../kit/toy/env.js';
import { makeStickman, makeTinRobot, makeCast, ACTION_NAMES } from '../kit/actor/index.js';

export const SEG = 2.6, FPS = 30;
const GAP = 40; // metres between one action's stage and the next

// What each action's demo does. `r` is the role, `t` the start time, `S` the stage's props (all in stage space).
const DEMO = {
  stand: (r, t) => r.at(t).stand().face('smug').lookAt([1.5, 1.2, 2], { dur: 1 }),
  walkTo: (r, t) => r.at(t + 0.2).walkTo([0, 0, 1.5]).then.walkTo([0, 0, 0], { yaw: 0 }),
  runTo: (r, t) => r.at(t + 0.2).runTo([0, 0, 2.2]).then.runTo([0, 0, 0], { yaw: 0 }),
  turnTo: (r, t) => r.at(t + 0.3).turnTo(1.6).then.turnTo(-1.2).then.turnTo(0),
  sit: (r, t, S) => r.at(t + 0.3).sit({ seat: S.seat, at: [0, 0, 0] }).face('calm'),
  kneel: (r, t) => r.at(t + 0.3).kneel().lookAt([0, 0, 1]),
  climbTo: (r, t, S) => r.at(t + 0.3).climbTo([0, S.climb, 0.02], { dur: 1.5 }),
  fall: (r, t) => r.at(t + 0.5).fall(),
  point: (r, t, S) => r.at(t + 0.3).point(S.mark, { hold: 1.4 }).lookAt(S.mark, { dur: 1.6 }),
  wave: (r, t) => r.at(t + 0.3).wave({ dur: 1.8 }).face('happy', 2),
  pickUp: (r, t, S) => r.at(t + 0.4).pickUp(S.box, { grip: S.grip }),
  carry: (r, t, S) => r.at(t).hold(S.box, { grip: S.grip }).after(0.3).walkTo([0, 0, 1.4]),
  putDown: (r, t, S) => r.at(t).hold(S.box, { grip: S.grip }).after(0.8).putDown(S.box, S.shelf),
  pour: (r, t, S) => r.at(t).hold(S.box, { grip: S.grip }).after(0.4).pour(S.box, S.pot, { dur: 1.8, grip: S.grip }),
  pullLever: (r, t, S) => { const c = r.at(t + 0.3).pullLever(S.knob0, { dir: [0, -0.2, -1], dist: 0.3 }); S.pull = c._lever; },
  hammer: (r, t, S) => r.at(t + 0.2).hammer(S.anvil, { hits: 4, rate: 2.2 }),
  write: (r, t, S) => r.at(t + 0.2).write(S.page, { dur: 2 }),
  laugh: (r, t) => r.at(t + 0.4).laugh(1.7),
  shrug: (r, t) => r.at(t + 0.5).shrug(1.4),
  flinch: (r, t) => r.at(t + 0.7).flinch(0.9),
  facepalm: (r, t) => r.at(t + 0.4).facepalm(1.6),
  cheer: (r, t) => r.at(t + 0.4).cheer(1.7),
  nod: (r, t) => r.at(t + 0.5).nod(3),
  shakeHead: (r, t) => r.at(t + 0.5).shakeHead(3).face('stern', 2),
  gasp: (r, t) => r.at(t + 0.6).gasp(1.3),
};
const LOOKS = [
  { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#4a3020', glasses: true },
  { costume: { kind: 'overalls' }, hat: 'cap', hatOpt: { goggles: true }, hairColor: '#7a4a2a', scarf: '#f0b53a' },
  { costume: { kind: 'uniform' }, hat: 'peaked', moustache: true },
];
// three stickmen (front, three-quarter, side-on) and the robot behind them on a step
const SPOTS = [
  { x: -1.2, y: 0, z: 0.4, yaw: 0.3, look: 0 },
  { x: 0.1, y: 0, z: 0.4, yaw: -0.95, look: 1 },
  { x: 1.25, y: 0, z: 0.9, yaw: 2.5, look: 2 },
  { x: 0, y: 1.9, z: -2.4, yaw: 0.2, robot: true },
];

function buildWorld() {
  const g = new THREE.Group();
  const floor = M(new THREE.PlaneGeometry(GAP * (ACTION_NAMES.length + 2), 60), mapped(canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#6a6570'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(30,26,40,0.4)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [GAP * (ACTION_NAMES.length + 2) / 2, 30] }), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [GAP * ACTION_NAMES.length / 2, 0, 0], cast: false });
  g.add(floor);
  const casts = [];
  ACTION_NAMES.forEach((name, i) => {
    const t0 = i * SEG, X = i * GAP;
    const wall = M(new THREE.PlaneGeometry(14, 16), matte('#8d8794', 0.95), { at: [X, 8, -5.5], cast: false });
    g.add(wall, M(rbox(6, 1.9, 3.2, 0.03), matte('#7d7884', 0.9), { at: [X, 0.95, -3] }));
    g.add(M(new THREE.PlaneGeometry(4.6, 1.0), mapped(signTex([name], { w: 1024, h: 224, bg: '#141a33', fg: '#ffffff', border: '#7fc4f0' }), 0.6), { at: [X, 4.75, -5.4], cast: false }));
    const cast = makeCast();
    SPOTS.forEach((sp, k) => {
      const stage = new THREE.Group(); // each performer has its own stage, turned to show a different side
      stage.position.set(X + sp.x, sp.y, sp.z);
      stage.rotation.y = sp.yaw;
      g.add(stage);
      const actor = sp.robot ? makeTinRobot({ h: 1.5 }) : makeStickman(LOOKS[sp.look]);
      stage.add(actor.g);
      const sc = actor.spec, arm = sc.armUp + sc.armLo, shY = sc.hipY + sc.shoulder[1];
      // props sized to the performer, so both bodies can do the same thing
      const S = { seat: sc.legLen * 0.86, climb: 0.9, mark: [arm * 1.6, shY + arm * 0.5, arm * 2], grip: { pos: [0, 0.1, 0.05], rot: [0.2, 0, 0] } };
      if (name === 'sit') stage.add(M(rbox(0.5, S.seat, 0.5, 0.02), paint('#1981a0'), { at: [0, S.seat / 2, -0.06] }));
      if (name === 'climbTo') { const l = ladder(2.2, 0.42, 8); l.position.set(0, 0, arm * 0.62); stage.add(l); }
      if (['pickUp', 'carry', 'putDown', 'pour'].includes(name)) {
        const box = name === 'pour' ? M(cyl(0.09, 0.2, 16, 0.11), paint('#f0b83a')) : M(rbox(0.2, 0.2, 0.2, 0.02), paint('#f0b83a'));
        const tbl = M(rbox(0.5, shY * 0.62, 0.4, 0.02), matte('#8a6a48', 0.85), { at: [sc.shoulder[0] + 0.12, shY * 0.31, arm * 0.9] });
        box.position.set(sc.shoulder[0] + 0.12, shY * 0.62 + 0.1, arm * 0.9);
        stage.add(tbl, box);
        S.box = box;
        S.shelf = [-(sc.shoulder[0] + 0.1), shY * 0.62 + 0.1, arm * 0.9];
        S.pot = [0, shY * 0.55, arm * 0.95];
        if (name !== 'pickUp') stage.add(M(rbox(0.5, shY * 0.62, 0.4, 0.02), matte('#8a6a48', 0.85), { at: [-(sc.shoulder[0] + 0.1), shY * 0.31, arm * 0.9] }));
        if (name === 'pour') stage.add(M(cyl(0.16, 0.24, 20), paint('#c44140'), { at: [0, shY * 0.55 - 0.14, arm * 0.95] }));
      }
      if (name === 'pullLever') {
        S.knob0 = [sc.shoulder[0], shY + arm * 0.1, arm * 0.85];
        const lever = new THREE.Group();
        lever.position.set(sc.shoulder[0], shY - arm * 0.9, arm * 0.85);
        lever.add(M(cyl(0.02, arm, 10), steel(), { at: [0, arm / 2, 0] }), M(new THREE.SphereGeometry(0.05, 14, 10), paint('#c44140'), { at: [0, arm, 0] }));
        stage.add(lever, M(rbox(0.2, 0.12, 0.2, 0.02), paint('#1981a0'), { at: [sc.shoulder[0], shY - arm * 0.9, arm * 0.85] }));
        S.lever = lever;
      }
      if (name === 'hammer') { S.anvil = [sc.shoulder[0] + 0.05, shY * 0.6, arm * 0.85]; stage.add(M(rbox(0.4, shY * 0.6, 0.3, 0.02), steel(0.4), { at: [S.anvil[0], shY * 0.3, S.anvil[2]] })); }
      if (name === 'write') { S.page = [-sc.shoulder[0], shY * 0.66, arm * 0.8]; stage.add(M(rbox(0.9, shY * 0.66, 0.5, 0.02), matte('#8a6a48', 0.85), { at: [0, shY * 0.33, arm * 0.85] }), M(new THREE.PlaneGeometry(0.3, 0.22), matte('#f6f1e2', 0.8), { at: [-sc.shoulder[0], shY * 0.66 + 0.004, arm * 0.8], rot: [-Math.PI / 2, 0, 0], cast: false })); }
      const role = cast.add(name + k, actor, { at: [0, 0, 0], yaw: 0, seed: k * 3.1 + i });
      DEMO[name](role, t0, S);
      if (S.lever) { const pull = S.pull, lv = S.lever; cast.extra = cast.extra || []; cast.extra.push((t) => { lv.rotation.x = -0.35 * Math.max(0, Math.min(1.1, pull(t))); }); }
    });
    casts.push({ cast, t0 });
  });
  return {
    g,
    update(t) {
      // only the stage on screen (and its neighbour during the hand-over) needs posing
      const i = Math.min(ACTION_NAMES.length - 1, Math.floor(t / SEG));
      const c = casts[i];
      c.cast.update(t);
      for (const f of c.cast.extra || []) f(t);
    },
  };
}

function cameraAt(t) {
  const i = Math.min(ACTION_NAMES.length - 1, Math.floor(t / SEG)), X = i * GAP, u = (t - i * SEG) / SEG;
  // a slow drift, so the reel is never a frozen frame
  const pos = new THREE.Vector3(X + 1.0 - 2.0 * u, 3.4, 18.5), look = new THREE.Vector3(X, 2.2, -1.2);
  return { pos, look, fov: 24, focus: 18, K: 0, mood: MOOD.DAY, shadow: 9, hazeD: 0.001 };
}

export default { id: 'gym-actions', look: 'toy', fps: FPS, frames: Math.round(ACTION_NAMES.length * SEG * FPS), buildWorld: () => ({ ...buildWorld(), cameraAt }) };
