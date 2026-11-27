// Built-in background crowd generator: deterministic, spaced, ground-snapped stickmen with staggered reactions.
//
//   const crowd = makeCrowd(g, { count: 6, area: [-3, 3, -3.2, -1.6], lookAt: [1.5, 1.2, 0], ground, seed: 4 });
//   crowd.react(W.crash, 'gasp', { stagger: 0.16, face: 'shock' });
//   crowd.react(W.win, 'cheer', { stagger: 0.2, face: 'grin' });
//   ...in update(t):  crowd.update(t);
import { makeCast } from './timeline.js';
import { makeStickman } from './skins/stick.js';
import { rng } from '../toy/parts.js';

const DEFAULT_COSTUMES = [
  { kind: 'worker', shirt: '#c9a67a' },
  { kind: 'overalls', denim: '#4b6b96' },
  { kind: 'suit', jacket: '#4d5870', tie: '#b8423c' },
  { kind: 'dress', dress: '#9b4f62' },
  { kind: 'waistcoat', vest: '#635344' },
  { kind: 'plain', shirt: '#7d8a72' },
];
const DEFAULT_HATS = ['cap', 'flat', 'bowler', 'fedora', 'none', 'none'];
const DEFAULT_HAIR = ['side', 'curly', 'bun', 'tuft', 'balding'];
const HAIR_COLORS = ['#3b281c', '#5a3a22', '#26201c', '#8c6239', '#6e6a68'];

export function makeCrowd(stage, o = {}) {
  const {
    count = 6,
    area = [-3, 3, -3.2, -1.6], // [xMin, xMax, zMin, zMax]
    seed = 1,
    ground = null,
    lookAt = [0, 1.1, 1],
    spacing = 0.78,
    avoid = [], // [[x, z, radius], ...]
    costumes = DEFAULT_COSTUMES,
    hats = DEFAULT_HATS,
    hairStyles = DEFAULT_HAIR,
    D = 0.58,
  } = o;

  const r = rng(seed * 317 + 19);
  const cast = makeCast(stage, ground ? { ground } : {});
  const [x0, x1, z0, z1] = area;
  const placed = [];
  const roles = [];

  for (let i = 0; i < count; i++) {
    let px = x0 + r() * (x1 - x0);
    let pz = z0 + r() * (z1 - z0);
    for (let tries = 0; tries < 36; tries++) {
      const cx = x0 + r() * (x1 - x0);
      const cz = z0 + r() * (z1 - z0);
      let ok = true;
      for (const [ox, oz] of placed) {
        if (Math.hypot(cx - ox, cz - oz) < spacing) { ok = false; break; }
      }
      if (ok) {
        for (const [ax, az, ar] of avoid) {
          if (Math.hypot(cx - ax, cz - az) < ar) { ok = false; break; }
        }
      }
      if (ok) { px = cx; pz = cz; break; }
    }
    placed.push([px, pz]);

    const hat = hats[Math.floor(r() * hats.length)];
    const costume = costumes[Math.floor(r() * costumes.length)];
    const hair = hairStyles[Math.floor(r() * hairStyles.length)];
    const hairColor = HAIR_COLORS[Math.floor(r() * HAIR_COLORS.length)];
    const actor = makeStickman({
      D: D * (0.94 + r() * 0.12),
      costume,
      hat: hat === 'none' ? undefined : hat,
      hair,
      hairColor,
      glasses: r() < 0.2,
    });
    const yaw = lookAt ? Math.atan2(lookAt[0] - px, lookAt[2] - pz) + (r() - 0.5) * 0.22 : (r() - 0.5) * 0.6;
    const role = cast.add(`crowd-${i}`, actor, { at: [px, 0, pz], yaw, seed: seed * 13 + i * 3.7 });
    roles.push(role);
  }

  return {
    cast,
    roles,
    positions: placed,
    // Trigger a staggered reaction wave (gasp, cheer, flinch, laugh, nod, shakeHead, shrug) on a word time
    react(t, kind = 'gasp', opts = {}) {
      const { dur = 1.0, stagger = 0.18, face = null } = opts;
      roles.forEach((role, i) => {
        const dt = roles.length > 1 ? (i / (roles.length - 1)) * stagger : 0;
        const cur = role.at(t + dt);
        if (typeof cur[kind] === 'function') cur[kind](dur);
        if (face) cur.face(face, dur + 0.4);
      });
      return this;
    },
    // Turn all crowd heads toward a target at time t
    lookAt(t, target, { dur = 2.0, stagger = 0.14 } = {}) {
      roles.forEach((role, i) => {
        const dt = roles.length > 1 ? (i / (roles.length - 1)) * stagger : 0;
        role.at(t + dt).lookAt(target, { dur });
      });
      return this;
    },
    update(t) {
      cast.update(t);
    },
  };
}
