#!/usr/bin/env node
// Image adapter (local addition to the Skill): Codex CLI built-in image generation
// (`image_generation` feature) -> local PNG with a REAL transparent background.
//
// Usage:
//   node scripts/codex-image.mjs --prompt scene-prompt.txt --output scene.png \
//     [--reference character.png ...] [--model MODEL] [--opaque] --allow-network
//   node scripts/codex-image.mjs --prompt scene-prompt.txt --output scene.png --dry-run
//   node scripts/codex-image.mjs --check existing.png
//
// Background: TRANSPARENT by default. The request asks Codex for a real alpha-channel PNG,
// a prompt that asks for a white/paper/checkerboard background is refused before any call,
// and the output is checked afterwards (no alpha, or < 10% fully transparent pixels ->
// receipt status "not-transparent", exit code 3; the paid file is kept, never retried).
// Pass --opaque only for full-frame art that must fill the canvas (backgrounds, avatar, banner).
//
// Behaviour (same conventions as the bundled gemini-media.mjs):
//   - requires explicit --allow-network (uses the user's Codex/ChatGPT quota)
//   - one request, no automatic retries
//   - Codex runs with a read-only sandbox; this script picks up the PNG Codex
//     writes under ~/.codex/generated_images/<thread id>/ and copies it to --output
//   - never overwrites; writes <output>.request.json as a receipt
//   - --dry-run prints the exact request without calling Codex; --check only inspects a PNG
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawn} from 'node:child_process';
import {inspectTransparency, TRANSPARENT_RULES, WHITE_BG} from './transparency.mjs';

const args = process.argv.slice(2);
const value = flag => args[args.indexOf(flag) + 1];
const required = flag => {
  if (!args.includes(flag) || !value(flag) || value(flag).startsWith('--')) throw new Error(`Required ${flag}`);
  return value(flag);
};

const listPngs = dir => {
  const out = new Map();
  if (!fs.existsSync(dir)) return out;
  for (const session of fs.readdirSync(dir, {withFileTypes: true})) {
    if (!session.isDirectory()) continue;
    const sdir = path.join(dir, session.name);
    for (const f of fs.readdirSync(sdir)) {
      if (f.toLowerCase().endsWith('.png')) {
        const p = path.join(sdir, f);
        out.set(p, fs.statSync(p).mtimeMs);
      }
    }
  }
  return out;
};

const resolveCodex = () => {
  const js = process.env.CODEX_JS ?? path.join(process.env.APPDATA ?? '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
  if (fs.existsSync(js)) return {cmd: process.execPath, pre: [js], shell: false};
  return {cmd: 'codex', pre: [], shell: process.platform === 'win32'};
};

async function main() {
  if (args.includes('--check')) {
    const check = await inspectTransparency(path.resolve(required('--check')));
    console.log(JSON.stringify(check));
    process.exit(check.ok ? 0 : 3);
  }
  const dryRun = args.includes('--dry-run');
  if (!dryRun && !args.includes('--allow-network')) throw new Error('Network disabled; pass --allow-network only after the user authorized this generation');
  const promptFile = path.resolve(required('--prompt'));
  const output = path.resolve(required('--output'));
  if (!output.toLowerCase().endsWith('.png')) throw new Error('--output must be a .png path');
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) throw new Error(`Output or prior request receipt exists; inspect it before any retry: ${output}`);
  const prompt = fs.readFileSync(promptFile, 'utf8').trim();
  if (!prompt) throw new Error('Prompt file is empty');
  const opaque = args.includes('--opaque');
  if (!opaque && WHITE_BG.test(prompt)) {
    throw new Error(`Prompt asks for "${prompt.match(WHITE_BG)[0]}", but images are generated with a transparent background. ` +
      'Replace that sentence with the TRANSPARENT background rules (TRANSPARENT_RULES in scripts/transparency.mjs), or pass --opaque for full-frame art.');
  }

  const references = [];
  for (let i = 0; i < args.length; i++) if (args[i] === '--reference') {
    const ref = path.resolve(args[i + 1] ?? '');
    if (!fs.existsSync(ref)) throw new Error(`Reference not found: ${ref}`);
    references.push(ref);
  }

  const instruction = [
    'Use your built-in image generation tool to generate exactly ONE image from the prompt below.',
    'Do not write code, do not run shell commands, do not create or edit files, and do not ask questions.',
    references.length ? 'The attached image(s) are references for character identity and drawing style; follow them closely but render the new scene described.' : '',
    opaque ? '' : `REQUIRED OUTPUT FORMAT: ${TRANSPARENT_RULES}`,
    'Reply with one short line once the image is generated.',
    '',
    '--- IMAGE PROMPT ---',
    prompt,
  ].filter(Boolean).join('\n');

  const {cmd, pre, shell} = resolveCodex();
  const codexHome = process.env.CODEX_HOME ?? path.join(os.homedir(), '.codex');
  const imagesDir = path.join(codexHome, 'generated_images');
  const model = args.includes('--model') ? required('--model') : null;

  if (dryRun) {
    console.log(JSON.stringify({status: 'dry-run', network_called: false, background: opaque ? 'opaque' : 'transparent',
      codex: [cmd, ...pre].join(' '), codex_args: ['exec', '--json', '--skip-git-repo-check', '--enable', 'image_generation', '-s', 'read-only',
        ...(model ? ['-m', model] : []), ...references.flatMap(r => ['-i', r]), '-'],
      images_dir: imagesDir, output, references, instruction}, null, 2));
    return;
  }

  const before = listPngs(imagesDir);
  const workdir = fs.mkdtempSync(path.join(os.tmpdir(), 'codex-image-'));
  const codexArgs = [...pre, 'exec', '--json', '--skip-git-repo-check', '--enable', 'image_generation', '-s', 'read-only', '-C', workdir];
  if (model) codexArgs.push('-m', model);
  for (const ref of references) codexArgs.push('-i', ref);
  codexArgs.push('-');
  const quoted = shell ? codexArgs.map(a => `"${a.replace(/"/g, '\\"')}"`) : codexArgs;

  const started = new Date();
  const record = {
    provider: 'codex-cli image_generation', started: started.toISOString(),
    prompt_file: promptFile, prompt_sha256: crypto.createHash('sha256').update(prompt).digest('hex'),
    references, model: model ?? '(codex default)', output,
    background: opaque ? 'opaque' : 'transparent',
  };
  fs.mkdirSync(path.dirname(output), {recursive: true});
  fs.writeFileSync(receipt, JSON.stringify({...record, status: 'submitted_or_unknown'}, null, 2), {flag: 'wx'});

  const code = await new Promise((resolve, reject) => {
    const child = spawn(cmd, quoted, {shell, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true});
    let log = '';
    child.stdout.on('data', d => { log += d; });
    child.stderr.on('data', d => { log += d; });
    const timer = setTimeout(() => { child.kill(); reject(new Error('codex exec timed out after 10 minutes')); }, 600000);
    child.on('error', reject);
    child.on('close', c => {
      clearTimeout(timer);
      // --json emits JSONL events; thread.started carries the session id that names the image folder.
      for (const line of log.split(/\r?\n/)) {
        try {
          const ev = JSON.parse(line);
          if (ev.type === 'thread.started' && ev.thread_id) record.codex_thread_id = ev.thread_id;
        } catch { /* non-JSON warning line */ }
      }
      record.codex_log_tail = log.slice(-2000);
      resolve(c);
    });
    child.stdin.end(instruction);
  });
  record.exit_code = code;
  record.finished = new Date().toISOString();

  // Only this run's session folder when the thread id is known (safe for parallel runs);
  // otherwise fall back to "new since start" (unsafe if several runs overlap).
  const ownDir = record.codex_thread_id ? path.join(imagesDir, record.codex_thread_id) : null;
  record.match = ownDir ? 'session-folder' : 'new-since-start (not parallel-safe)';
  const fresh = [...listPngs(imagesDir)]
    .filter(([p, m]) => ownDir ? path.dirname(p) === ownDir : (!before.has(p) && m >= started.getTime() - 1000))
    .sort((a, b) => a[1] - b[1]);
  record.generated_candidates = fresh.map(([p]) => p);

  if (!fresh.length) {
    fs.writeFileSync(receipt, JSON.stringify({...record, status: 'failed', error: 'No new image found in ' + imagesDir}, null, 2));
    throw new Error(`Codex produced no image (exit ${code}). See ${receipt}`);
  }
  const source = fresh.at(-1)[0];
  const sig = fs.readFileSync(source).subarray(0, 8).toString('hex');
  if (sig !== '89504e470d0a1a0a') {
    fs.writeFileSync(receipt, JSON.stringify({...record, status: 'failed', error: 'Generated file is not a PNG', source}, null, 2));
    throw new Error(`Generated file is not a PNG: ${source}`);
  }
  fs.copyFileSync(source, output, fs.constants.COPYFILE_EXCL);
  fs.rmSync(workdir, {recursive: true, force: true});
  if (!opaque) {
    const check = await inspectTransparency(output);
    record.transparency = {has_alpha: check.has_alpha, transparent_share: check.transparent_share, reason: check.reason};
    if (!check.ok) {
      fs.writeFileSync(receipt, JSON.stringify({...record, status: 'not-transparent', source}, null, 2));
      console.error(`Image is NOT transparent (${check.reason}). Kept at ${output} but do not use it as a sprite or overlay; ` +
        'fix the prompt and ask the user before another paid call.');
      process.exit(3);
    }
  }
  fs.writeFileSync(receipt, JSON.stringify({...record, status: 'ok', source}, null, 2));
  console.log(JSON.stringify({status: 'ok', output, source, background: record.background,
    transparent_share: record.transparency?.transparent_share, extra_images: fresh.length - 1}));
}

main().catch(err => { console.error(err.message); process.exit(1); });
