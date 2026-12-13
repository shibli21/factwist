// QA review of finished videos by agy (Gemini Hydrogen), for the skill factwist-qa (.claude/skills/factwist-qa).
//   node tools/qa.mjs review 027-irelands-worst-driver [more...]     (run from engine/)
//   node tools/qa.mjs report 027-irelands-worst-driver [more...]
//
// review, per video: runs the cheap checks (ffprobe, loudness, flicker.py, flightcheck, spatialcheck), cuts
// out/final.mp4 into frame sheets (2 frames a second, 30 per sheet, stamped with time and flight), writes context.md
// (the plan, the house faults, the check results, the last round's issues) and has agy watch the video, look at the
// sheets and return the JSON of tools/qa/schema.json, with the prompt in tools/qa/prompt.md. The review must prove
// it heard the narration (first and last sentence) or it is run once more; a second failure stops that video.
// Writes videos/<name>/qa/round-N.json (N = 1 + the rounds already there) and prints a short issue list: that list,
// not the sheets, is what the fixer reads. Up to 3 agy reviews run at once. Exit code: 0 all pass, 2 some need
// fixes, 1 a review failed.
//
// report: compiles videos/<name>/qa/report.md from the round JSONs and the fixer's qa/fixes-N.md notes, and deletes
// the working folders (sheets, the video copy, agy's scratch files).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, ROOT } from './common.mjs';

const MODEL = process.env.FACTWIST_QA_MODEL || 'gemini-4-hydrogen-medium';
const PARALLEL = 3;
const SHEET_SECONDS = 15;
const QA = path.join(ENGINE, 'tools', 'qa');
const FONT = path.join(ENGINE, 'public', 'fonts', 'Poppins-ExtraBold.ttf');

const [cmd, ...names] = process.argv.slice(2);
if (!['review', 'report'].includes(cmd) || !names.length) {
  console.error('usage: node tools/qa.mjs review|report <NNN-slug> [more...]');
  process.exit(1);
}

// ---------- small helpers

function run(bin, args, { cwd = ENGINE, timeout = 300000, env = process.env } = {}) {
  return new Promise((resolve) => {
    const p = spawn(bin, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { out += d; });
    const timer = setTimeout(() => { out += `\n[timed out after ${timeout / 1000} s]`; p.kill(); }, timeout);
    p.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, out: String(e) }); });
    p.on('close', (code) => { clearTimeout(timer); resolve({ code, out }); });
  });
}

const tail = (s, chars = 2500) => (s.length > chars ? '...\n' + s.slice(-chars) : s).trim();
const readIf = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');

// the markdown section under a heading that matches re, down to the next heading of the same or a higher level
function section(md, re) {
  const lines = md.split(/\r?\n/);
  const i = lines.findIndex((l) => /^#{1,6}\s/.test(l) && re.test(l));
  if (i < 0) return '';
  const level = /^#+/.exec(lines[i])[0].length;
  let j = i + 1;
  while (j < lines.length && !(new RegExp(`^#{1,${level}}\\s`).test(lines[j]))) j++;
  return lines.slice(i, j).join('\n').trim();
}

function rounds(qaDir) {
  if (!fs.existsSync(qaDir)) return [];
  return fs.readdirSync(qaDir).map((f) => /^round-(\d+)\.json$/.exec(f)).filter(Boolean).map((m) => Number(m[1])).sort((a, b) => a - b);
}

function flightsOf(timing) {
  const cut = Object.entries(timing.CUT || {}).sort((a, b) => a[1] - b[1]);
  const end = timing.frames / timing.fps;
  return cut.filter(([k]) => k !== 'end').map(([k, t], i, all) => ({ id: k, start: t, end: i + 1 < all.length ? all[i + 1][1] : end }));
}

// words of a sentence for the proof check; numbers are dropped (the model writes "fifty" for "50")
const NUM = /^(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|percent)$/;
const words = (s) => s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter((w) => w && !NUM.test(w));
function overlap(expected, heard) {
  const e = words(expected); const h = new Set(words(heard));
  return e.length ? e.filter((w) => h.has(w)).length / e.length : 0;
}

// ---------- review

async function prepare(name) {
  const dir = path.join(ROOT, 'videos', name);
  const final = path.join(dir, 'out', 'final.mp4');
  if (!fs.existsSync(final)) throw new Error(`no ${final}`);
  const qaDir = path.join(dir, 'qa');
  const round = (rounds(qaDir).at(-1) || 0) + 1;
  const work = path.join(qaDir, `.work-${round}`);
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  fs.copyFileSync(final, path.join(work, 'final.mp4'));
  fs.copyFileSync(FONT, path.join(work, 'font.ttf'));

  const timing = JSON.parse(fs.readFileSync(path.join(dir, 'timing.json'), 'utf8'));
  const flights = flightsOf(timing);

  // the cheap checks, all at once
  const probeP = run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate:format=duration', '-of', 'compact', final]);
  const loudP = run('ffmpeg', ['-hide_banner', '-nostats', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const flickerP = run('python', [path.join(ENGINE, 'tools', 'flicker.py'), final], { timeout: 600000 });
  // Places import bare packages from engine/node_modules, just as in preflight.mjs.
  const sceneEnv = { ...process.env, NODE_PATH: [path.join(ENGINE, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) };
  const flightP = run('bun', ['tools/flightcheck.mjs', name], { env: sceneEnv });
  const spatialP = run('bun', ['tools/spatialcheck.mjs', name], { timeout: 600000, env: sceneEnv });

  // frame sheets: 2 a second, 6 x 5 per sheet, time and flight stamped on each tile
  const length = timing.frames / timing.fps;
  // a last sliver under a second (60.17 s = 4 sheets and 0.17 s) has no frame at 2 a second: leave it off
  const n = Math.max(1, Math.ceil((length - 1) / SHEET_SECONDS));
  const sheets = await Promise.all(Array.from({ length: n }, async (_, i) => {
    const t0 = i * SHEET_SECONDS;
    const stamps = flights.filter((f) => f.end > t0 && f.start < t0 + SHEET_SECONDS).map((f) =>
      `drawtext=fontfile=font.ttf:text='${f.id}':x=10:y=46:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.6:enable='between(t,${(f.start - t0).toFixed(3)},${(f.end - t0 - 0.001).toFixed(3)})'`);
    const vf = ['fps=2', 'scale=270:480', `drawtext=fontfile=font.ttf:text='%{pts\\:hms\\:${t0}}':x=10:y=10:fontsize=26:fontcolor=yellow:box=1:boxcolor=black@0.6`, ...stamps, 'tile=6x5:padding=4:color=white'].join(',');
    const file = `sheet-${i + 1}.jpg`;
    const r = await run('ffmpeg', ['-v', 'error', '-y', '-ss', String(t0), '-t', String(SHEET_SECONDS), '-i', 'final.mp4', '-vf', vf, '-frames:v', '1', '-q:v', '3', file], { cwd: work });
    if (r.code !== 0 || !fs.existsSync(path.join(work, file))) throw new Error(`sheet ${i + 1}: ${tail(r.out, 400)}`);
    return file;
  }));

  const [probe, loud, flicker, flight, spatial] = await Promise.all([probeP, loudP, flickerP, flightP, spatialP]);
  const lufs = /I:\s+(-?[\d.]+) LUFS/.exec(loud.out.split('Summary:').at(-1) || '');
  const peak = /Peak:\s+(-?[\d.]+) dBFS/.exec(loud.out.split('Summary:').at(-1) || '');
  const checks = [
    `ffprobe (expected 1080x1920, 30 fps, ${length.toFixed(2)} s, an audio stream):\n${probe.out.trim()}`,
    `loudness: ${lufs ? lufs[1] : '?'} LUFS integrated (target -14), true peak ${peak ? peak[1] : '?'} dBFS`,
    `flicker.py on final.mp4 (compressed: treat as places to look, not proof):\n${tail(flicker.out, 1500)}`,
    `flightcheck.mjs (camera):\n${tail(flight.out, 2000)}`,
    `spatialcheck.mjs (props, feet, z-fighting):\n${tail(spatial.out, 2000)}`,
  ].join('\n\n');

  // context.md: the plan, the faults to look for, the checks, the last round
  const voice = readIf(path.join(dir, 'voiceover.txt')).trim();
  let sentences = '';
  try {
    sentences = JSON.parse(readIf(path.join(dir, 'sentence_times.json'))).sentences
      .map((s) => `${s.start.toFixed(2)}-${s.end.toFixed(2)} s: ${s.text}`).join('\n');
  } catch { /* no sentence times */ }
  const script = readIf(path.join(dir, 'script.md'));
  const plan = [section(script, /shot list/i), section(script, /place cards/i)].filter(Boolean).join('\n\n') || script.slice(0, 15000);
  const ricks = JSON.parse(readIf(path.join(dir, 'style.json')).trim() || '{}')?.style === 'ricks';
  const style = readIf(path.join(ROOT, 'docs', ricks ? 'ricks-pipeline.md' : 'house-style.md'));
  let last = '';
  if (round > 1) {
    const prev = JSON.parse(fs.readFileSync(path.join(qaDir, `round-${round - 1}.json`), 'utf8'));
    last = (prev.issues || []).map((x) => `- ${x.id} [${x.severity}] ${x.time_s} s ${x.flight} ${x.category}: ${x.problem}`).join('\n');
    const fixes = readIf(path.join(qaDir, `fixes-${round - 1}.md`)).trim();
    if (fixes) last += `\n\nWhat the fixer says was changed:\n${fixes}`;
  }
  const context = [
    `# ${name}, review round ${round}`,
    `Length ${length.toFixed(2)} s at ${timing.fps} fps. Flights: ${flights.map((f) => `${f.id} ${f.start.toFixed(2)}-${f.end.toFixed(2)} s`).join(', ')}.`,
    `## Exact narration text\n${voice}`,
    sentences && `## Sentence times (narration)\n${sentences}`,
    plan && `## The plan (from script.md)\n${plan}`,
    ricks ? section(style, /reviewing a travelling take/i)
      : `## House faults to look for\n${section(style, /what goes wrong/i)}\n\n${section(style, /camera and editing/i)}\n\n${section(style, /words on screen/i)}`,
    `## Automatic checks\n${checks}`,
    last && `## Last round's issues (report each in "previous")\n${last}`,
  ].filter(Boolean).join('\n\n');
  fs.writeFileSync(path.join(work, 'context.md'), context);
  return { name, dir, qaDir, work, round, voice, sheets };
}

async function review(job) {
  const sentences = job.voice.split(/(?<=[.!?])\s+/).filter(Boolean);
  const prompt = fs.readFileSync(path.join(QA, 'prompt.md'), 'utf8').replace('sheet-N.jpg', `sheet-${job.sheets.length}.jpg`);
  for (let attempt = 1; attempt <= 2; attempt++) {
    const started = Date.now();
    const r = await run('agy', ['-p', prompt, '--model', MODEL, '--dangerously-skip-permissions', '--disable-slash-commands',
      '--print-timeout', '560s', '--output-format', 'json', '--json-schema', path.join(QA, 'schema.json')], { cwd: job.work, timeout: 620000 });
    const seconds = Math.round((Date.now() - started) / 1000);
    let res = null; let why = '';
    try {
      const outer = JSON.parse(r.out.slice(r.out.indexOf('{'), r.out.lastIndexOf('}') + 1));
      res = outer.structured_output || JSON.parse(outer.response);
    } catch { why = `no JSON from agy (exit ${r.code}): ${tail(r.out, 300)}`; }
    if (res) {
      const first = overlap(sentences[0] || '', res.proof?.first_sentence_heard || '');
      const lastS = overlap(sentences.at(-1) || '', res.proof?.last_sentence_heard || '');
      if (first < 0.6 || lastS < 0.6) { why = `proof failed (first sentence ${Math.round(first * 100)}%, last ${Math.round(lastS * 100)}% of words heard)`; res = null; }
    }
    if (res) {
      res.issues = (res.issues || []).map((x, i) => ({ id: `r${job.round}-${i + 1}`, ...x }));
      const out = { video: job.name, round: job.round, model: MODEL, seconds, attempt, ...res };
      fs.writeFileSync(path.join(job.qaDir, `round-${job.round}.json`), JSON.stringify(out, null, 2));
      return out;
    }
    console.error(`${job.name}: review attempt ${attempt} failed: ${why}`);
    if (attempt === 2) throw new Error(why);
  }
}

const SEV = { high: 'H', medium: 'M', low: 'L' };
function summary(r) {
  const count = (s) => r.issues.filter((x) => x.severity === s).length;
  const lines = [`${r.video} round ${r.round}: ${r.verdict.toUpperCase()}  (high ${count('high')}, medium ${count('medium')}, low ${count('low')})  agy ${r.seconds} s`,
    `  ${r.summary}`, `  audio: ${r.audio_notes}`];
  if (r.previous?.length) lines.push(`  previous: ${r.previous.map((p) => `${p.id} ${p.status}`).join(', ')}`);
  const order = { high: 0, medium: 1, low: 2 };
  for (const x of [...r.issues].sort((a, b) => order[a.severity] - order[b.severity] || a.time_s - b.time_s)) {
    const span = x.end_s ? `${x.time_s}-${x.end_s}` : `${x.time_s}`;
    lines.push(`  ${x.id} ${SEV[x.severity]} ${span}s ${x.flight} ${x.category}: ${x.problem} => ${x.fix}`);
  }
  lines.push(`  flights: ${(r.flights || []).map((f) => `${f.flight} ${f.score}`).join(', ')}`);
  for (const f of (r.flights || []).filter((f) => f.scene_prompt || f.enhancements?.length)) {
    lines.push(`  scene ${f.flight} (${f.score}): ${f.scene_prompt}`);
    for (const e of f.enhancements || []) lines.push(`    + ${e}`);
  }
  lines.push(`  ideas: ${(r.ideas || []).length} (listed in the report, not built)`);
  return lines.join('\n');
}

async function reviewAll() {
  const queue = [...names];
  const status = {};
  const worker = async () => {
    while (queue.length) {
      const name = queue.shift();
      try {
        const job = await prepare(name);
        const r = await review(job);
        console.log('\n' + summary(r));
        status[name] = r.verdict === 'pass' ? 'pass' : 'fix';
      } catch (e) {
        console.log(`\n${name}: REVIEW FAILED: ${e.message}`);
        status[name] = 'failed';
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(PARALLEL, names.length) }, worker));
  console.log('\n' + names.map((n) => `${status[n].padEnd(7)} ${n}`).join('\n'));
  process.exit(Object.values(status).includes('failed') ? 1 : Object.values(status).includes('fix') ? 2 : 0);
}

// ---------- report

function report(name) {
  const qaDir = path.join(ROOT, 'videos', name, 'qa');
  const all = rounds(qaDir).map((n) => JSON.parse(fs.readFileSync(path.join(qaDir, `round-${n}.json`), 'utf8')));
  const md = [`# QA report: ${name}`, '',
    `Reviewer: agy ${all[0]?.model || MODEL}. ${all.length} review round(s). Written by \`engine/tools/qa.mjs report\`.`, ''];
  for (const r of all) {
    md.push(`## Round ${r.round}: ${r.verdict}`, '', r.summary, '', `Audio: ${r.audio_notes}`, '');
    if (r.previous?.length) md.push(`Last round's issues: ${r.previous.map((p) => `${p.id} ${p.status}${p.note ? ` (${p.note})` : ''}`).join('; ')}`, '');
    if (r.issues.length) {
      md.push('| id | sev | time | flight | kind | problem | fix |', '|---|---|---|---|---|---|---|');
      for (const x of r.issues) md.push(`| ${x.id} | ${x.severity} | ${x.time_s}${x.end_s ? `-${x.end_s}` : ''} s | ${x.flight} | ${x.category} | ${x.problem.replace(/\|/g, '/')} | ${x.fix.replace(/\|/g, '/')} |`);
      md.push('');
    }
    md.push(`Flight scores: ${(r.flights || []).map((f) => `${f.flight} ${f.score}`).join(', ')}`, '');
    for (const f of (r.flights || []).filter((f) => f.scene_prompt || f.enhancements?.length)) md.push(`- **${f.flight}** (${f.score}): ${f.scene_prompt}`, ...(f.enhancements || []).map((e) => `  - ${e}`));
    const fixes = readIf(path.join(qaDir, `fixes-${r.round}.md`)).trim();
    if (fixes) md.push('', `### Fixes after round ${r.round}`, '', fixes);
    md.push('');
  }
  const last = all.at(-1);
  if (last) {
    md.push('## Still open after the last review', '');
    md.push(last.issues.length ? last.issues.map((x) => `- ${x.id} (${x.severity}) ${x.time_s} s ${x.flight} ${x.category}: ${x.problem}`).join('\n') : 'Nothing.', '');
    const ideas = all.flatMap((r) => r.ideas || []);
    md.push('## Ideas (not built)', '', ideas.length ? ideas.map((i) => `- ${i.flight}: ${i.idea}`).join('\n') : 'None.', '');
  }
  fs.writeFileSync(path.join(qaDir, 'report.md'), md.join('\n'));
  for (const d of fs.readdirSync(qaDir).filter((d) => d.startsWith('.work-'))) fs.rmSync(path.join(qaDir, d), { recursive: true, force: true });
  console.log(`${name}: wrote qa/report.md (${all.length} rounds), working folders deleted`);
}

if (cmd === 'review') await reviewAll();
else for (const n of names) report(n);
