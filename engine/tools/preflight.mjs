// Every check that needs no render, in one go (2026-12-05). Run it after every change to a place, before any still.
//   bun tools/preflight.mjs 027-irelands-worst-driver        (or a gym scene: bun tools/preflight.mjs gym-stickman-proto)
// It runs, on the same scene code the render uses:
//   flightcheck.mjs   the camera: swings (TURN), sideways slides (SLIDE), pans instead of pushes (PAN)
//   spatialcheck.mjs  every 0.1 s: feet and bodies against the ground (FEET), props (FLOAT, SUNK), the set hiding the
//                     aim (BLOCK) or a person (HIDDEN), the camera inside things (INSIDE), people through the set (LIMB,
//                     INSIDE), hands short of what they touch (REACH), seats (SEAT), flicker (ZFIGHT), people inside
//                     each other (ACTOR), a foot on another's head in the picture (TANGENT), a head filling the frame (TIGHT)
// A few seconds for a whole video. Exit code 1 if anything is found. stills.mjs and render.mjs run it first and stop
// on a finding (pass --no-preflight to them to look at a broken frame on purpose).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sceneFile } from './headless.mjs';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function preflight(id, { quiet = false, every = 0.1 } = {}) {
  if (!sceneFile(id)) throw new Error(`preflight: no scene "${id}"`);
  const t0 = Date.now();
  const out = [];
  let bad = false;
  for (const [tool, args] of [['flightcheck.mjs', []], ['spatialcheck.mjs', ['--every', String(every)]]]) {
    const r = spawnSync('bun', [path.join('tools', tool), id, ...args], { cwd: ENGINE, encoding: 'utf8', shell: true });
    const text = (r.stdout || '') + (r.stderr || '');
    if (r.status !== 0) bad = true;
    const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.includes('THREE.WARNING'));
    out.push(r.status === 0 ? `${tool}: ${lines.pop()}` : `${tool}:\n${lines.join('\n')}`);
  }
  const summary = `preflight ${id}: ${bad ? 'FINDINGS' : 'clean'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`;
  if (!quiet || bad) console.log(out.join('\n') + '\n' + summary);
  return !bad;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv[2];
  if (!sceneFile(id)) { console.error('usage: bun tools/preflight.mjs NNN-slug | gym-id'); process.exit(2); }
  process.exit(preflight(id) ? 0 : 1);
}
