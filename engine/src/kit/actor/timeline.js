// The animation framework, part 1: the timeline. A scene tells each actor what to do and when, one readable line per
// action, timed to narration words. This file turns those lines into a pose for any time t.
//
//   const cast = makeCast(g);                 // g: the place's group; actors added to the cast are put on it
//   const wald = cast.add('wald', makeStickman({...}), { at: [1, 0, 2], yaw: 0.6 });
//   wald.at(W.wald - 1.2).walkTo([4, 0, 2]).then.sit({ seat: 0.55 });
//   wald.at(W.shook).shakeHead().face('stern');
//   wald.at(W.armour).pickUp(plate).then.walkTo(P.engine).then.putDown(plate, P.bench);
//   ...each frame:  cast.update(t)
//
// Everything is a pure function of t: any frame can be rendered on its own, in any order (Remotion renders frames in
// parallel tabs). Nothing here knows what a character looks like; it only produces poses for the core (core.js).
//
// Three kinds of cue:
//   base   where the actor is and what its legs and body do (stand, walk, run, sit, climb...). One at a time.
//   over   something laid over the base for a while (an arm gesture, a reaction, a head turn). Several can overlap;
//          each fades in and out, and a later one wins where they touch the same limb.
//   face   the expression. Swaps in one frame.
import * as THREE from 'three';
import { restPose, blendPose, hangTarget } from './core.js';
import { makeContact } from './contact.js';

export const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// arrive with a slight overshoot (secondary motion)
export const back = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = 1.3, y = x - 1;
  return 1 + (c + 1) * y * y * y + c * y * y;
};
// a small pull the other way first (anticipation), then arrive with overshoot
export const antic = (x) => (x <= 0 ? 0 : x < 0.16 ? -0.06 * Math.sin((Math.PI * x) / 0.16) : back((x - 0.16) / 0.84));
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const _v = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
// SPACES. An actor lives on a "stage": the Object3D its group is added to (a place, or the scene itself).
// Positions written as [x, y, z] are in stage space, so a place can be moved without touching its acting.
// A target can also be an Object3D anywhere in the scene, a function of time, or another actor (their head).

class Cursor {
  constructor(role, t) {
    this.role = role;
    this.t = t;
    this.end = t;
  }
  // the next action starts when the last one ends
  get then() {
    const c = new Cursor(this.role, this.end);
    return c;
  }
  // the next action starts s seconds after this cursor's time
  after(s) {
    return new Cursor(this.role, this.t + s);
  }
  base(cue) {
    cue.t0 = this.t;
    this.role.baseCues.push(cue);
    this.role.compile(); // a walk's length depends on where the actor is by then, so work it out now
    this.end = Math.max(this.end, this.t + (Number.isFinite(cue.dur) ? cue.dur : 0));
    return cue;
  }
  over(cue) {
    cue.t0 = this.t;
    cue.in = cue.in ?? 0.22;
    cue.out = cue.out ?? 0.25;
    cue.open = !Number.isFinite(cue.dur);
    this.role.overCues.push(cue);
    this.role.dirty = true;
    if (Number.isFinite(cue.dur)) this.end = Math.max(this.end, this.t + cue.dur);
    return cue;
  }
  // expression from now on (or for `dur` seconds, then back to what it was)
  face(name, dur = Infinity) {
    this.role.faces.push({ t0: this.t, name, dur });
    return this;
  }
  // mouth flaps while the narration speaks this character's line
  says(dur) {
    this.role.talks.push([this.t, this.t + dur]);
    return this;
  }
}

export class Role {
  constructor(cast, name, actor, o = {}) {
    this.cast = cast;
    this.name = name;
    this.actor = actor;
    this.spec = actor.spec;
    this.ground = o.ground || null;
    this.ignoreGround = !!o.ignoreGround;
    const at = o.at || [0, 0, 0];
    const g0 = !this.ignoreGround && (this.ground || cast.ground);
    const y0 = g0 ? g0(at[0], at[2]) : (at[1] ?? 0);
    this.root0 = { x: at[0], y: y0, z: at[2], yaw: o.yaw || 0 };
    this.baseCues = [];
    this.overCues = [];
    this.faces = [{ t0: -1e9, name: o.face || 'calm', dur: Infinity }];
    this.talks = [];
    this.stepEvents = []; // footfalls, worked out again at every compile
    this.events = []; // { t, kind: 'hit' | 'grab' | 'drop', pos } added by the actions themselves
    this.seed = o.seed ?? name.length * 7.3 + name.charCodeAt(0);
    this.idle = o.idle ?? 1; // 0 = no breathing or blinking
    this.contact = o.contact ?? true;
    this.touch = o.touch || []; // names of actors this one is meant to touch (tools/spatialcheck.mjs ACTOR leaves those pairs alone) // false: this actor may pass through the set (kit/actor/contact.js)
    this.dirty = true;
  }
  at(t) {
    return new Cursor(this, t);
  }
  compile() {
    this.dirty = false;
    this.stepEvents.length = 0;
    this.baseCues.sort((a, b) => a.t0 - b.t0);
    let prev = null;
    for (const c of this.baseCues) {
      const s0 = prev ? prev.root(c.t0 - prev.t0) : { ...this.root0 };
      c.init(s0, this);
      prev = c;
    }
    this.overCues.sort((a, b) => a.t0 - b.t0);
    // an open-ended cue (carry, hands on hips) lasts until the next cue that uses one of its limbs
    this.overCues.forEach((c, i) => {
      if (!c.open) return;
      c.dur = Infinity;
      for (let k = i + 1; k < this.overCues.length; k++) {
        const n = this.overCues[k];
        if (n.t0 > c.t0 && n.ch.some((x) => c.ch.includes(x))) { c.dur = n.t0 - c.t0; break; }
      }
    });
    this.faces.sort((a, b) => a.t0 - b.t0);
  }
  baseAt(t) {
    let cur = null, prev = null;
    for (const c of this.baseCues) {
      if (c.t0 > t) break;
      prev = cur;
      cur = c;
    }
    return [cur, prev];
  }
  get groundAt() {
    return this.ignoreGround ? null : (this.ground || this.cast.ground || null);
  }
  // where the actor stands at time t: { x, y, z, yaw }
  rootAt(t) {
    if (this.dirty) this.compile();
    const [cur] = this.baseAt(t);
    const r = cur ? cur.root(t - cur.t0) : this.root0;
    const ground = this.groundAt;
    if (ground && !(cur && cur.ignoreGround)) return { x: r.x, y: ground(r.x, r.z), z: r.z, yaw: r.yaw };
    return r;
  }
  get stage() {
    return this.actor.g.parent;
  }
  headStage(t, out = new THREE.Vector3()) {
    const r = this.rootAt(t);
    return out.set(r.x, r.y + this.spec.hipY + this.spec.head[1], r.z);
  }
  // any kind of target -> a point in this actor's stage space
  stagePos(target, t, out = new THREE.Vector3()) {
    if (typeof target === 'function') target = target(t);
    if (Array.isArray(target)) return out.set(target[0], target[1] ?? 0, target[2] ?? 0);
    if (target?.isVector3) return out.copy(target);
    if (target instanceof Role) {
      target.headStage(t, out);
      if (target.stage !== this.stage) { if (target.stage) { target.stage.updateWorldMatrix(true, false); target.stage.localToWorld(out); } if (this.stage) { this.stage.updateWorldMatrix(true, false); this.stage.worldToLocal(out); } }
      return out;
    }
    if (target?.isObject3D) {
      target.updateWorldMatrix(true, false);
      target.getWorldPosition(out);
      if (this.stage) { this.stage.updateWorldMatrix(true, false); this.stage.worldToLocal(out); }
      return out;
    }
    throw new Error('timeline: bad target');
  }
  // any kind of target -> the actor's own space, at the root it has right now
  toLocal(target, t, out = new THREE.Vector3()) {
    this.stagePos(target, t, out);
    const g = this.actor.g;
    return out.sub(g.position).applyAxisAngle(_Y, -g.rotation.y);
  }
  // push: [dx, dz] in stage space, from contact.js, when the actor stands where the set is
  poseAt(t, push = null) {
    if (this.dirty) this.compile();
    const spec = this.spec, g = this.actor.g;
    let P = restPose(spec);
    const [cur, prev] = this.baseAt(t);
    let r = this.rootAt(t);
    if (push) {
      const gr = this.groundAt, x = r.x + push[0], z = r.z + push[1];
      r = { x, y: gr && !(cur && cur.ignoreGround) ? gr(x, z) : r.y, z, yaw: r.yaw };
    }
    g.position.set(r.x, r.y, r.z);
    g.rotation.set(0, r.yaw, 0);
    if (cur) {
      cur.pose(t - cur.t0, P, this);
      const bi = cur.blendIn ?? 0.25;
      if (prev && t - cur.t0 < bi) {
        const Q = restPose(spec);
        prev.pose(t - prev.t0, Q, this);
        P = blendPose(spec, Q, P, ease((t - cur.t0) / bi));
      }
    }
    // idle life: a breath, nothing more (the target style stands almost still)
    if (this.idle) P.hip += 0.004 * this.idle * Math.sin(t * 2.1 + this.seed);
    const ctx = { role: this, spec, t, cast: this.cast };
    for (const c of this.overCues) {
      const lt = t - c.t0;
      if (lt < 0) break;
      if (lt > c.dur + c.out) continue;
      const wIn = c.snap ? 1 : (c.easeIn || antic)(lt / c.in);
      const wOut = Number.isFinite(c.dur) ? ease((c.dur + c.out - lt) / c.out) : 1;
      c.fn(P, wIn * wOut, lt, ctx, c);
    }
    // ground contact: plant each foot on groundAt(x, z) and lower hips so the lower leg never stretches
    const ground = this.groundAt;
    if (ground && !(cur && cur.ignoreGround)) {
      const cy = Math.cos(r.yaw), sy = Math.sin(r.yaw), maxDrop = spec.legLen * 0.85;
      let maxHip = Infinity, anyPlanted = false;
      for (const s of ['L', 'R']) {
        const f = P['foot' + s], lift = f[1];
        const wx = r.x + f[0] * cy + f[2] * sy;
        const wz = r.z - f[0] * sy + f[2] * cy;
        const dy = Math.max(-maxDrop, Math.min(maxDrop, ground(wx, wz) - r.y));
        P['foot' + s] = [f[0], lift + dy, f[2]];
        if (lift <= 0.02) {
          anyPlanted = true;
          const sx = s === 'L' ? 1 : -1;
          const d2 = (f[2] - P.shift[1]) ** 2 + (f[0] - P.shift[0] - sx * spec.hip[0]) ** 2;
          const cap = lift + dy + spec.ankle + Math.sqrt(Math.max(0.01, spec.legLen ** 2 - d2)) - spec.hip[1] - spec.hipY;
          if (cap < maxHip) maxHip = cap;
        }
      }
      if (anyPlanted && P.hip > maxHip) P.hip = maxHip;
    }
    // expression: the last face cue still in force; a reaction may have set its own above
    if (!P._face) {
      let name = 'calm';
      for (const f of this.faces) {
        if (f.t0 > t) break;
        if (t - f.t0 <= f.dur) name = f.name;
      }
      P.face = name;
    } else P.face = P._face;
    delete P._face;
    // blink: about every 3.5 s, three frames long, at a time that depends only on t and the actor
    if (this.idle) {
      const period = 3.4, n = Math.floor((t + this.seed) / period), at = n * period - this.seed + hash(n + this.seed) * 2.2;
      P.blink = t >= at && t < at + 0.1 ? 1 : 0;
    }
    for (const [a, b] of this.talks) if (t >= a && t < b) P.talk = Math.floor((t - a) * 7.5 + hash(Math.floor((t - a) * 3)) * 0.6) % 2 ? 0 : 1;
    // velocity in the actor's own space, for trailing scarves and ties
    const r0 = this.rootAt(t - 1 / 30), vx = (r.x - r0.x) * 30, vz = (r.z - r0.z) * 30, cy = Math.cos(r.yaw), sy = Math.sin(r.yaw);
    P.vel = [vx * cy - vz * sy, (r.y - r0.y) * 30, vx * sy + vz * cy];
    P.time = t;
    return P;
  }
  update(t) {
    let P = this.poseAt(t);
    this.actor.setPose(P);
    if (this.afterPose) for (const f of this.afterPose) f(t, P); // (gags.js: steam, a popped hat, a purple head)
    // contact with the set: hands stop on surfaces, seated legs clear the seat, a standing body is pushed out of things
    if (this.contact && this.cast.contact) P = this.cast.contact.resolve(this, P, t);
    return P;
  }
}

// Named grip presets for cast.attach(prop, t, socket, 'hammer' | { grip: 'tool', ... }).
// +y of a hand socket runs along the forearm, out of the hand.
export const GRIP = {
  tool:      { pos: [0, 0.01, 0.02], rot: [1.3, 0, 0] },          // hammer, axe, wrench, broom
  hammer:    { pos: [0, 0.01, 0.02], rot: [1.3, 0, 0] },          // alias for tool
  cup:       { pos: [0, 0.02, 0.03], rot: [0.3, 0, 0] },          // mug, glass, bottle
  clipboard: { pos: [0.02, 0.14, 0.05], rot: [-0.5, 0.2, 0.15] }, // clipboard, notebook, map
  pen:       { pos: [0, 0.03, 0.02], rot: [0.4, 0, 0] },          // pencil, pen, chalk
  point:     { pos: [0, 0.04, 0], rot: [0, 0, 0] },               // sword, pointer, torch along forearm
  carry:     { pos: [0, 0.12, 0.04], rot: [0, 0, 0] },            // sack, lantern hanging from hand
};

// stage: the place's group. Given, an actor added to the cast is put on it (unless it already has a parent).
// o.ground: optional (x, z) => y height function in stage space for foot contact on slopes, stairs and decks.
// o.contact: false turns off contact with the set (kit/actor/contact.js); on by default whenever there is a stage.
export function makeCast(stage = null, o = {}) {
  const roles = [], byName = {};
  const props = new Map(); // prop -> { home, events: [{ t, socket, pos, quat } | { t, world: [x,y,z], rot }] }
  const cast = {
    roles,
    ground: o.ground || null,
    contact: stage && o.contact !== false && !globalThis.FACTWIST_NO_CONTACT ? makeContact(stage) : null, // (kit/actor/contact.js)
    add(name, actor, o) {
      if (stage && !actor.g.parent) stage.add(actor.g);
      const r = new Role(cast, name, actor, o);
      roles.push(r);
      byName[name] = r;
      return r;
    },
    get: (name) => byName[name],
    // a prop changes hands: socket = an actor's sockets.handL / handR (or any Object3D), or null to set it down
    attach(prop, t, socket, grip = {}) {
      if (typeof grip === 'string') {
        if (!GRIP[grip]) throw new Error(`timeline: unknown grip preset "${grip}"`);
        grip = GRIP[grip];
      } else if (grip && typeof grip.grip === 'string') {
        if (!GRIP[grip.grip]) throw new Error(`timeline: unknown grip preset "${grip.grip}"`);
        grip = { ...GRIP[grip.grip], ...grip };
      }
      prop.userData.carried = true; // (contact.js: a carried prop is not part of the set the hands meet)
      if (!props.has(prop)) props.set(prop, { home: { parent: prop.parent, pos: prop.position.clone(), quat: prop.quaternion.clone() }, events: [] });
      // grip: { pos, rot } in the hand's space; or, when set down, { place: [x, y, z] in `stage` space, rot }
      const e = { t, socket, pos: new THREE.Vector3(...(grip.pos || [0, 0, 0])), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...(grip.rot || [0, 0, 0]))), place: grip.place || null, stage: grip.stage || null, spin: grip.spin || null };
      const list = props.get(prop).events;
      list.push(e);
      list.sort((a, b) => a.t - b.t);
    },
    update(t) {
      for (const r of roles) r.update(t);
      for (const [prop, rec] of props) {
        let e = null;
        for (const x of rec.events) {
          if (x.t > t) break;
          e = x;
        }
        if (e && e.socket) {
          if (prop.parent !== e.socket) e.socket.add(prop);
          prop.position.copy(e.pos);
          prop.quaternion.copy(e.quat);
          if (e.spin) e.spin(prop, t - e.t, t);
        } else {
          const home = rec.home;
          if (prop.parent !== home.parent && home.parent) home.parent.add(prop);
          if (e && e.place) {
            _v.set(e.place[0], e.place[1], e.place[2]);
            if (e.stage !== home.parent) {
              if (e.stage) { e.stage.updateWorldMatrix(true, false); e.stage.localToWorld(_v); }
              if (home.parent) { home.parent.updateWorldMatrix(true, false); home.parent.worldToLocal(_v); }
            }
            prop.position.copy(_v);
            prop.quaternion.copy(e.quat);
          } else {
            prop.position.copy(home.pos);
            prop.quaternion.copy(home.quat);
          }
        }
      }
    },
    // every footfall, hit, grab and drop of every actor, for dust puffs and sound: [{ t, kind, pos (stage space), who }]
    events() {
      const out = [];
      for (const r of roles) {
        if (r.dirty) r.compile();
        for (const e of [...r.stepEvents, ...r.events]) out.push({ ...e, who: r.name });
      }
      return out.sort((a, b) => a.t - b.t);
    },
  };
  return cast;
}

// An action is defined once and then every actor, of every style, can do it: role.at(t).<name>(...)
export function defineAction(name, fn) {
  Cursor.prototype[name] = function (...args) {
    fn(this, ...args);
    return this;
  };
}
export { Cursor, hangTarget };
