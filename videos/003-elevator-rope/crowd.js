// A small crowd helper for 003 (the actor framework has no crowd system): it casts a list of spots with varied
// 1850s clothes (frock coats and top hats, work caps, dresses with the hair up, a few children), and lets a place
// direct them all at once with a little per-person delay, so reactions ripple instead of firing in unison.
//
//   const crowd = makeCrowd(cast, [[x, z, yaw], ...], { seed: 3, y: 0, prefix: 'c' });
//   crowd.each((role, j, i) => role.at(W.up + j * 0.3).lookAt(otis));   // j: this person's 0..1 jitter
// Everything stays a pure function of t (the jitter comes from rng(seed) at build time).
import { makeStickman } from '@kit/actor';
import { rng } from '@kit/toy/parts.js';

const JACKETS = ['#3d4a66', '#5a3a2e', '#2f4a3b', '#6b5a48', '#40304a', '#7a6a50', '#2b2f3e', '#6a3a3a'];
const TIES = ['#b5342c', '#e0b040', '#f4efe2', '#2b4d8c', '#1f1a22'];
const DRESSES = ['#7a3b5a', '#2f5d7a', '#8a5a34', '#5c6a48', '#a04a3a', '#4a4a7a', '#b07a3a'];
const HAIR = ['#2b2420', '#4a3020', '#7a4a2a', '#5b3a26', '#b08a52', '#8a8a8a'];
const HATS = ['#1d1c24', '#3a3430', '#5a4a3c', '#24283a'];

// one person's look, from a seeded stream
export function period(r, kind = null) {
  const pick = (a) => a[Math.floor(r() * a.length)];
  const k = kind || (r() < 0.62 ? 'man' : r() < 0.8 ? 'woman' : r() < 0.6 ? 'worker' : 'child');
  if (k === 'modern') return { costume: { kind: 'plain', color: pick(['#1f8a8a', '#e0603a', '#3a5ab0', '#f0b83a', '#7a3b8a', '#3a8a4a']), button: '#f4efe2' }, hair: r() < 0.5 ? 'side' : 'bun', hairColor: pick(HAIR), glasses: r() < 0.3 };
  if (k === 'woman') return { costume: { kind: 'plain', color: pick(DRESSES), button: '#f4efe2' }, hair: 'bun', hairColor: pick(HAIR) };
  if (k === 'worker') return { costume: { kind: 'overalls', denim: pick(['#3f6fb0', '#5a6f8a', '#6b5a48']), shirt: '#efe6cf', kerchief: pick(['#c44140', '#f0b53a']) }, hat: 'cap', hatOpt: { color: pick(['#3a4c7c', '#5a4a3c', '#6a4a3a']) }, hairColor: pick(HAIR) };
  if (k === 'child') return { D: 0.46, costume: { kind: 'plain', color: pick(['#c44140', '#2f5d7a', '#e0b040', '#5c6a48']) }, hair: r() < 0.5 ? 'tuft' : 'bun', hairColor: pick(HAIR) };
  const hat = r() < 0.7 ? 'topper' : null;
  return {
    costume: { kind: 'suit', jacket: pick(JACKETS), tie: pick(TIES) }, hair: 'side', hairColor: pick(HAIR),
    hat, hatOpt: hat ? { color: pick(HATS), band: pick(['#7c2530', '#1a1a1a', '#3a3a5a']) } : undefined,
    moustache: r() < 0.35, glasses: r() < 0.15,
  };
}

export function makeCrowd(cast, spots, { seed = 1, y = 0, prefix = 'crowd', kinds = null, face = 'calm' } = {}) {
  const r = rng(seed), roles = [], jit = [];
  spots.forEach(([x, z, yaw, kind], i) => {
    const look = period(r, kind || (kinds ? kinds[i % kinds.length] : null));
    const role = cast.add(`${prefix}${i}`, makeStickman(look), { at: [x, y, z], yaw, face, seed: seed * 31 + i * 7.7 });
    roles.push(role);
    jit.push(r());
  });
  return {
    roles,
    each(fn) { roles.forEach((role, i) => fn(role, jit[i], i)); },
    setVisible(v) { for (const role of roles) role.actor.g.visible = v; },
  };
}

// spots in rows of an arc round a centre, facing it: rows of [radius, count], from angle a0 to a1 (0 = +z)
export function arcSpots(cx, cz, rows, a0, a1, { seed = 2, wobble = 0.25 } = {}) {
  const r = rng(seed), out = [];
  rows.forEach(([rad, n], ri) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * (i + 0.5 + (ri % 2) * 0.5)) / (n + (ri % 2) * 0.5);
      const rr = rad + (r() - 0.5) * wobble;
      const x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr;
      out.push([x, z, Math.atan2(cx - x, cz - z) + (r() - 0.5) * 0.3]);
    }
  });
  return out;
}
