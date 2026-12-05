// The animation framework: cartoon emotion gags, the ones Ricks Clips lays over its stickmen (2026-12-05,
// research/RicksClips3000/rea/chars.md): the head goes purple with steam puffs popping out of both sides, a hat jumps
// off the head and drops back, sweat drops fly, an anger mark throbs, stars circle a dazed head, a "!" pops up.
//
//   r.at(W.purple).gag('purple', { dur: 1.6 }).gag('steam', { dur: 1.6 }).gag('tremble', { dur: 1.6 });
//   r.at(W.shock).gag('hatPop').gag('alert');
//   r.at(W.hit).gag('stars', { dur: 2 });
//
// kinds: purple | red | pale (head colour), steam, hatPop, sweat, anger, stars, alert, tremble (a rage shake)
// Every gag is a pure function of t, drawn on the actor's head so it follows every turn and lean, and built only when
// a role first asks for it. Works on any skin that has a head; colour gags need a skin with a `skull` (stick.js).
import * as THREE from 'three';
import { defineAction, back, ease } from './timeline.js';
import { charMat, ink } from '../toy/mat.js';

const TINT = { purple: '#8a4fd6', red: '#f0503c', pale: '#bfe3d0' };
const DUR = { purple: 1.4, red: 1.4, pale: 1.4, steam: 1.4, hatPop: 0.75, sweat: 0.8, anger: 1.4, stars: 2.0, alert: 0.9, tremble: 1.2 };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const frac = (x) => x - Math.floor(x);
const BALL = new THREE.SphereGeometry(1, 20, 14);
const _o = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler();
// put a head-attached part at a point given in WORLD axes from the head's centre (up is world up, whatever the head is
// doing: stars over a man lying on his face still circle above him), turned by a world-axes euler
function worldPlace(head, m, off, rot) {
  head.updateWorldMatrix(true, false);
  _w.setFromMatrixPosition(head.matrixWorld).add(off);
  m.position.copy(head.worldToLocal(_w));
  head.getWorldQuaternion(_qi).invert();
  m.quaternion.copy(_qi.multiply(_q.setFromEuler(_e.set(rot[0], rot[1], rot[2]))));
}

function starGeo() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.45 : 1;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
  g.translate(0, 0, -0.17);
  return g;
}

// one gag layer per actor, made on its first gag
function layer(role) {
  if (role.gagLayer) return role.gagLayer;
  const actor = role.actor, head = actor.head, spec = role.spec, R = spec.headR || spec.D * 0.48 || 0.28;
  const cues = [];
  const built = {};
  const lw = R * 0.07;
  const white = charMat({ color: '#ffffff', tone: 0.9, spec: 0.4 });
  const mk = (geo, mat, line = lw) => { const m = new THREE.Mesh(geo, mat); m.castShadow = false; m.userData.noCollide = true; ink(m, line / Math.max(1e-4, 1)); m.visible = false; head.add(m); return m; };
  const build = {
    steam() { // four puffs a side, each a little cloud of three balls
      const puffs = [];
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const g = new THREE.Group();
        g.userData.noCollide = true;
        for (const [x, y, r] of [[0, 0, 1], [0.78, 0.22, 0.72], [-0.7, 0.18, 0.7], [0.15, 0.72, 0.68], [0.1, -0.5, 0.55]]) { const b = new THREE.Mesh(BALL, white); b.position.set(x, y, 0); b.scale.setScalar(r); ink(b, 0.3 / r); g.add(b); }
        g.visible = false;
        head.add(g);
        puffs.push({ g, s, i });
      }
      return puffs;
    },
    sweat() {
      const mat = charMat({ color: '#8fd0f4', tone: 0.88, spec: 1.4 });
      const geo = new THREE.SphereGeometry(1, 16, 12); geo.scale(0.75, 1.15, 0.75);
      return [[-1, 0.2], [1, 0.0], [1, 0.45]].map(([s, d]) => ({ m: mk(geo, mat, lw * 0.6 / (R * 0.12)), s, d }));
    },
    anger() { // the cross-shaped vein mark: four bent strokes
      const g = new THREE.Group();
      const mat = charMat({ color: '#e8322d', tone: 0.85, spec: 1 });
      const arc = new THREE.TorusGeometry(0.5, 0.13, 8, 16, Math.PI / 2);
      for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(arc, mat); m.rotation.z = k * Math.PI / 2 + Math.PI / 4; m.position.set(Math.cos(k * Math.PI / 2 + Math.PI / 4) * 0.75, Math.sin(k * Math.PI / 2 + Math.PI / 4) * 0.75, 0); m.rotation.z += Math.PI; ink(m, 0.22); g.add(m); }
      g.visible = false;
      head.add(g);
      return g;
    },
    stars() {
      const geo = starGeo(), mat = charMat({ color: '#ffd23a', tone: 0.86, spec: 1.3 });
      return [0, 1, 2].map((i) => { const m = new THREE.Mesh(geo, mat); ink(m, 0.35); m.visible = false; head.add(m); return m; });
    },
    alert() { // "!": a tapered bar and a dot, red
      const g = new THREE.Group();
      const mat = charMat({ color: '#ff3b30', tone: 0.86, spec: 1.2 });
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 1, 14), mat); bar.position.y = 0.35; ink(bar, 0.12);
      const dot = new THREE.Mesh(BALL, mat); dot.scale.setScalar(0.17); dot.position.y = -0.38; ink(dot, 0.12 / 0.17);
      g.add(bar, dot);
      g.visible = false;
      head.add(g);
      return g;
    },
  };
  const get = (k) => built[k] || (built[k] = build[k]());
  let skullBase = null, hatBase = null;

  const L = {
    cues,
    add(c) { cues.push(c); if (build[c.kind]) get(c.kind); },
    update(t) {
      // which cue of each kind is on (the last one started)
      const on = {};
      for (const c of cues) if (t >= c.t0 && t < c.t0 + c.dur) on[c.kind] = c;
      // head colour
      const skull = actor.skin?.skull;
      if (skull) {
        if (!skullBase) skullBase = skull.material.uniforms.uColor.value.clone();
        const c = on.purple || on.red || on.pale;
        const col = skull.material.uniforms.uColor.value.copy(skullBase);
        if (c) {
          const lt = t - c.t0, k = Math.min(clamp01(lt / 0.12), clamp01((c.dur - lt) / 0.25));
          col.lerp(new THREE.Color(c.color || TINT[c.kind]), k);
        }
      }
      // steam: each puff is born at the side of the head, swells as it rises outward, then shrinks away
      if (built.steam) for (const p of built.steam) {
        const c = on.steam;
        if (!c) { p.g.visible = false; continue; }
        const lt = t - c.t0, u = frac(lt / 0.6 + p.i * 0.34 + (p.s > 0 ? 0.17 : 0));
        const k = Math.min(clamp01(lt / 0.1), clamp01((c.dur - lt) / 0.2));
        const sc = R * 0.2 * (u < 0.35 ? back(u / 0.35) : 1 - ease((u - 0.35) / 0.65) * 0.85) * k;
        p.g.visible = sc > 1e-4;
        p.g.scale.setScalar(Math.max(sc, 1e-4));
        p.g.position.set(p.s * R * (1.32 + 0.85 * u), R * (0.92 + 0.7 * u), -R * 0.05); // (above the ears, at the hat's brim, as Ricks puts them)
        p.g.rotation.z = p.s * u * 0.6;
      }
      // hat jumps off the head, spins a little and drops back with a small bounce
      const hat = actor.skin?.hat;
      if (hat) {
        if (!hatBase) hatBase = { y: hat.position.y, rx: hat.rotation.x, rz: hat.rotation.z };
        const c = on.hatPop;
        hat.position.y = hatBase.y; hat.rotation.x = hatBase.rx; hat.rotation.z = hatBase.rz;
        if (c) {
          const u = (t - c.t0) / c.dur, up = u < 0.8 ? 4 * (u / 0.8) * (1 - u / 0.8) : 0.18 * Math.sin(Math.PI * (u - 0.8) / 0.2);
          hat.position.y += R * (c.height ?? 1.3) * up;
          hat.rotation.z += (c.spin ?? 0.5) * Math.sin(Math.PI * Math.min(1, u / 0.8));
          hat.rotation.x += -0.25 * Math.sin(Math.PI * Math.min(1, u / 0.8));
        }
      }
      // sweat drops fly off in arcs
      if (built.sweat) for (const d of built.sweat) {
        const c = on.sweat;
        if (!c) { d.m.visible = false; continue; }
        const u = clamp01((t - c.t0) / c.dur - d.d * 0.3);
        d.m.visible = u > 0 && u < 1;
        const sc = R * 0.12 * (1 - u * 0.5);
        d.m.scale.setScalar(sc);
        d.m.position.set(d.s * R * (0.85 + 0.9 * u), R * (0.5 + 0.9 * u - 1.6 * u * u), R * 0.15);
        d.m.rotation.z = -d.s * (0.4 + u);
      }
      // anger mark throbs on the upper side of the head
      if (built.anger) {
        const c = on.anger, g = built.anger;
        g.visible = !!c;
        if (c) {
          const lt = t - c.t0, k = Math.min(back(clamp01(lt / 0.18)), clamp01((c.dur - lt) / 0.15));
          const s = R * 0.22 * k * (1 + 0.18 * Math.max(0, Math.sin(lt * 14)));
          g.scale.setScalar(Math.max(s, 1e-4));
          g.position.set(R * 0.62, R * 0.62, R * 0.5);
          g.rotation.set(0, 0.6, 0);
        }
      }
      // stars circle above a dazed head
      if (built.stars) built.stars.forEach((m, i) => {
        const c = on.stars;
        m.visible = !!c;
        if (!c) return;
        const lt = t - c.t0, k = Math.min(clamp01(lt / 0.2), clamp01((c.dur - lt) / 0.2));
        const a = lt * 4.2 + (i * Math.PI * 2) / 3;
        worldPlace(head, m, _o.set(Math.cos(a) * R * 0.95, R * (1.12 + 0.08 * Math.sin(a * 2)), Math.sin(a) * R * 0.95), [0, -a, lt * 3]);
        m.scale.setScalar(Math.max(1e-4, R * 0.17 * k));
      });
      // "!" pops up over the head and wobbles
      if (built.alert) {
        const c = on.alert, g = built.alert;
        g.visible = !!c;
        if (c) {
          const lt = t - c.t0, k = Math.min(back(clamp01(lt / 0.2)), clamp01((c.dur - lt) / 0.15));
          g.scale.setScalar(Math.max(1e-4, R * 0.45 * k));
          worldPlace(head, g, _o.set(R * 0.35, R * 1.55, 0), [0, 0, -0.2 + 0.12 * Math.sin(lt * 18) * (1 - clamp01(lt / 0.5))]);
        }
      }
    },
  };
  role.gagLayer = L;
  role.afterPose = role.afterPose || [];
  role.afterPose.push((t) => L.update(t));
  return L;
}

// role.at(t).gag(kind, { dur, color, height, spin })
defineAction('gag', (cur, kind, o = {}) => {
  if (!DUR[kind]) throw new Error(`gag: unknown kind "${kind}" (${Object.keys(DUR).join(', ')})`);
  const dur = o.dur ?? DUR[kind];
  if (kind === 'tremble') {
    // a rage shake: the head and body judder (fast, small, deterministic)
    cur.over({ ch: ['head'], dur, in: 0.05, out: 0.15, snap: true, fn(P, w, lt) {
      const j = Math.sin(lt * 61) * 0.5 + Math.sin(lt * 37 + 1.3) * 0.5;
      P.head = [P.head[0] + 0.05 * j * w, P.head[1], P.head[2] + 0.06 * Math.sin(lt * 53) * w];
      P.roll += 0.02 * j * w;
    } });
    return;
  }
  layer(cur.role).add({ t0: cur.t, kind, dur, ...o });
  cur.end = Math.max(cur.end, cur.t + dur);
});

export const GAG_NAMES = Object.keys(DUR);
