// Every check that needs no render, in one go (2026-12-05). Run it after every change to a place, before any still.
//   bun tools/preflight.mjs 027-irelands-worst-driver        (or a gym scene: bun tools/preflight.mjs gym-stickman-proto)
// It runs, on the same scene code the render uses:
//   flightcheck.mjs   the camera: swings (TURN), sideways slides (SLIDE), pans instead of pushes (PAN)
//   spatialcheck.mjs  every 0.1 s: feet and bodies against the ground (FEET), props (FLOAT, SUNK), the set hiding the
//                     aim (BLOCK) or a person (HIDDEN), the camera inside things (INSIDE), people through the set (LIMB,
//                     INSIDE), hands short of what they touch (REACH), seats (SEAT), flicker (ZFIGHT), people inside
//                     each other (ACTOR), a foot on another's head in the picture (TANGENT), a head filling the frame (TIGHT)
// About 10 to 35 s for a one-minute video (2026-12-06, with fastray.mjs: 021, 051 and 102 in 20 to 34 s, the same
// findings as before, when they took 1 to 11 minutes). Exit code 1 if
// anything is found. stills.mjs and render.mjs run it first and stop on a finding (pass --no-preflight to them to look
// at a broken frame on purpose).
// A clean result is remembered (in Temp, per scene) with a fingerprint of everything the check reads: the video's
// .js and .json files, engine/src, these tools and the package lock. While none of that changes, the next preflight,
// still or render says "clean (unchanged ...)" at once instead of checking again. --force (or FACTWIST_PREFLIGHT_FORCE=1)
// checks anyway. Findings are never remembered: a scene with findings is checked every time.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sceneFile, VIDEOS } from './headless.mjs';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MEMO = path.join(os.tmpdir(), 'factwist-preflight');
const TOOLS = ['preflight.mjs', 'flightcheck.mjs', 'spatialcheck.mjs', 'headless.mjs', 'fastray.mjs'];

// a hash of every file the check reads for this scene
export function fingerprint(id, every) {
  const h = crypto.createHash('sha1');
  h.update(`every=${every}\n`);
  const add = (f) => { h.update(path.relative(ENGINE, f) + '\n'); h.update(fs.readFileSync(f)); };
  const walk = (dir, keep, skip = new Set()) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (!skip.has(e.name)) walk(f, keep, skip); } else if (keep.test(e.name)) add(f);
    }
  };
  walk(path.join(ENGINE, 'src'), /./);
  for (const t of TOOLS) add(path.join(ENGINE, 'tools', t));
  for (const f of ['package.json', 'bun.lock']) if (fs.existsSync(path.join(ENGINE, f))) add(path.join(ENGINE, f));
  if (!id.startsWith('gym-')) walk(path.join(VIDEOS, id), /\.(m?js|jsx|json)$/, new Set(['out', 'audio', 'qa', 'node_modules']));
  return h.digest('hex');
}

export function preflight(id, { quiet = false, every = 0.1, force = !!process.env.FACTWIST_PREFLIGHT_FORCE } = {}) {
  if (!sceneFile(id)) throw new Error(`preflight: no scene "${id}"`);
  const memo = path.join(MEMO, `${id}.json`);
  const fp = fingerprint(id, every);
  if (!force) {
    try {
      const m = JSON.parse(fs.readFileSync(memo, 'utf8'));
      if (m.fp === fp && m.clean) {
        if (!quiet) console.log(`preflight ${id}: clean (unchanged since the check at ${m.at}; --force to check again)`);
        return true;
      }
    } catch {}
  }
  const t0 = Date.now();
  const out = [];
  let bad = false;
  for (const [tool, args] of [['flightcheck.mjs', []], ['spatialcheck.mjs', ['--every', String(every)]]]) {
    const r = spawnSync('bun', [path.join('tools', tool), id, ...args], { cwd: ENGINE, encoding: 'utf8', env: { ...process.env, NODE_PATH: [path.join(ENGINE, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) } });
    const text = (r.stdout || '') + (r.stderr || '');
    if (r.status !== 0) bad = true;
    const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.includes('THREE.WARNING'));
    out.push(r.status === 0 ? `${tool}: ${lines.pop()}` : `${tool}:\n${lines.join('\n')}`);
  }
  const summary = `preflight ${id}: ${bad ? 'FINDINGS' : 'clean'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`;
  if (!quiet || bad) console.log(out.join('\n') + '\n' + summary);
  try {
    if (bad) fs.rmSync(memo, { force: true });
    else if (fingerprint(id, every) === fp) { // (not if a file changed while it ran)
      fs.mkdirSync(MEMO, { recursive: true });
      fs.writeFileSync(memo, JSON.stringify({ fp, clean: true, at: new Date().toLocaleString() }));
    }
  } catch {}
  return !bad;
}

// Every video at once, four at a time, into a report (bun tools/preflight.mjs --all [--every 0.25] [--skip 102-x,...]):
// reports/preflight.md lists each video's findings, so an older video is fixed before it is rendered again.
async function all() {
  const { spawn } = await import('node:child_process');
  const fs = await import('node:fs');
  const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
  const every = arg('--every', '0.25'), skip = new Set((arg('--skip', '') || '').split(',').filter(Boolean));
  const vids = fs.readdirSync(path.resolve(ENGINE, '../videos')).filter((d) => /^\d{3}-/.test(d) && !skip.has(d) && fs.existsSync(path.resolve(ENGINE, '../videos', d, 'video.js'))).sort();
  const run = (tool, id, extra = []) => new Promise((res) => {
    const p = spawn('bun', [path.join('tools', tool), id, ...extra], { cwd: ENGINE, shell: true });
    let out = '';
    p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => res({ code, lines: out.split(/\r?\n/).filter((l) => l.trim() && !l.includes('THREE.WARNING')) }));
  });
  const results = {};
  let next = 0;
  const worker = async () => {
    while (next < vids.length) {
      const id = vids[next++];
      const f = await run('flightcheck.mjs', id), s = await run('spatialcheck.mjs', id, ['--every', every]);
      const flagged = f.lines.filter((l) => /\b(TURN|SLIDE|PAN)\b/.test(l) && /^\s*\d+\s/.test(l));
      const finds = s.lines.filter((l) => /^\s{2}[A-Z]+\s/.test(l));
      const broke = (f.code > 1 || s.code > 1 || (s.code !== 0 && !finds.length)) ? (s.code !== 0 && !finds.length ? s.lines.slice(-3) : f.lines.slice(-3)) : null;
      results[id] = { flagged, finds, broke };
      console.log(`${id}: ${broke ? 'ERROR' : flagged.length + finds.length ? `${flagged.length} camera, ${finds.length} space` : 'clean'}`);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  const kinds = {};
  for (const r of Object.values(results)) for (const l of r.finds) { const k = l.trim().split(/\s+/)[0]; kinds[k] = (kinds[k] || 0) + 1; }
  const clean = vids.filter((v) => !results[v].broke && !results[v].flagged.length && !results[v].finds.length);
  const md = [`# Preflight of every video (${new Date().toISOString().slice(0, 10)})`, '',
    `\`bun tools/preflight.mjs --all\` (spatialcheck every ${every} s; a single video's preflight samples every 0.1 s and may find a little more). Read-only: nothing was changed or rendered. Fix a video's findings before it is rendered again (CLAUDE.md "Staging rules", skill \`ricks-stickman\`).`, '',
    `${vids.length} videos: ${clean.length} clean, ${vids.length - clean.length} with findings. Findings by kind: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`, '',
    ...vids.flatMap((v) => { const r = results[v]; if (!r.broke && !r.flagged.length && !r.finds.length) return []; return [`## ${v}`, '', ...(r.broke ? ['The check could not run:', '', '```', ...r.broke, '```'] : []), ...(r.flagged.length ? ['Camera (flightcheck):', '', '```', ...r.flagged.map((l) => l.trim()), '```'] : []), ...(r.finds.length ? ['Space (spatialcheck):', '', '```', ...r.finds.map((l) => l.trim()), '```'] : []), '']; }),
    clean.length ? `## Clean\n\n${clean.join(', ')}\n` : ''];
  const file = path.resolve(ENGINE, '../reports/preflight.md');
  fs.writeFileSync(file, md.join('\n'));
  console.log(`report: ${file}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--all')) {
  await all();
  process.exit(0);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv[2];
  if (!sceneFile(id)) { console.error('usage: bun tools/preflight.mjs NNN-slug | gym-id'); process.exit(2); }
  process.exit(preflight(id, { force: process.argv.includes('--force') || !!process.env.FACTWIST_PREFLIGHT_FORCE }) ? 0 : 1);
}
