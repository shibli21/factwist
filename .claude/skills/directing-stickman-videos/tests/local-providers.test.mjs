// Offline checks for this installation's Codex image and Gemini TTS adapters.
// No test here calls Codex or the Gemini API.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import sharp from 'sharp';
import {inspectTransparency, TRANSPARENT_RULES, WHITE_BG} from '../scripts/transparency.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'local-providers-'));
test.after(() => fs.rmSync(tmp, {recursive: true, force: true}));
const run = (script, args, env = {}) => spawnSync(process.execPath, [`scripts/${script}`, ...args],
  {cwd: root, encoding: 'utf8', timeout: 60000, env: {...process.env, ...env}});
const file = (name, text) => { const f = path.join(tmp, name); fs.writeFileSync(f, text); return f; };

// 300x200 sheet: two black figures on a clear or white canvas.
const sheet = async (name, background) => {
  const f = path.join(tmp, name);
  const figure = {create: {width: 40, height: 120, channels: 4, background: {r: 0, g: 0, b: 0, alpha: 1}}};
  await sharp({create: {width: 300, height: 200, channels: 4, background}})
    .composite([{input: figure, left: 55, top: 40}, {input: figure, left: 205, top: 40}]).png().toFile(f);
  return f;
};

test('a real alpha sheet passes and an opaque white sheet fails', async () => {
  const clear = await inspectTransparency(await sheet('clear.png', {r: 0, g: 0, b: 0, alpha: 0}));
  assert.equal(clear.ok, true);
  assert.ok(clear.transparent_share > 0.8);
  const white = await inspectTransparency(await sheet('white.png', {r: 255, g: 255, b: 255, alpha: 1}));
  assert.equal(white.ok, false);
  assert.equal(white.transparent_share, 0);
  const flat = path.join(tmp, 'flat.png');
  await sharp({create: {width: 20, height: 20, channels: 3, background: '#ffffff'}}).png().toFile(flat);
  assert.match((await inspectTransparency(flat)).reason, /no alpha channel/);
});

test('--check reports transparency through the exit code without a network call', async () => {
  assert.equal(run('codex-image.mjs', ['--check', await sheet('c1.png', {r: 0, g: 0, b: 0, alpha: 0})]).status, 0);
  assert.equal(run('codex-image.mjs', ['--check', await sheet('c2.png', {r: 255, g: 255, b: 255, alpha: 1})]).status, 3);
});

test('white-background wording is caught and transparent wording is not', () => {
  for (const s of ['pure white background', 'Off-white backdrop', 'on a paper background', 'checkerboard background']) assert.match(s, WHITE_BG);
  assert.doesNotMatch(TRANSPARENT_RULES, WHITE_BG);
  assert.doesNotMatch('a white cap on a transparent background', WHITE_BG);
});

test('image adapter refuses to run without authorization or with a white-background prompt', () => {
  const prompt = file('p.txt', 'A slender ink stickman waving.');
  const out = path.join(tmp, 'p.png');
  const blocked = run('codex-image.mjs', ['--prompt', prompt, '--output', out]);
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /Network disabled/);
  const white = run('codex-image.mjs', ['--prompt', file('w.txt', 'A stickman on a pure white background.'), '--output', out, '--dry-run']);
  assert.equal(white.status, 1);
  assert.match(white.stderr, /transparent background/);
  assert.equal(fs.existsSync(out), false);
  assert.equal(fs.existsSync(`${out}.request.json`), false);
});

test('image dry run asks for real transparency by default and omits it for --opaque', () => {
  const prompt = file('d.txt', 'A slender ink stickman waving.');
  const out = path.join(tmp, 'd.png');
  const dry = JSON.parse(run('codex-image.mjs', ['--prompt', prompt, '--output', out, '--dry-run']).stdout);
  assert.equal(dry.network_called, false);
  assert.equal(dry.background, 'transparent');
  assert.ok(dry.instruction.includes(TRANSPARENT_RULES));
  for (const arg of ['exec', '--enable', 'image_generation', 'read-only']) assert.ok(dry.codex_args.includes(arg), arg);
  const opaque = JSON.parse(run('codex-image.mjs', ['--prompt', prompt, '--output', out, '--opaque', '--dry-run']).stdout);
  assert.equal(opaque.background, 'opaque');
  assert.ok(!opaque.instruction.includes('TRANSPARENT background'));
  assert.equal(fs.existsSync(`${out}.request.json`), false);
});

test('image adapter never overwrites an existing output', async () => {
  const existing = await sheet('exists.png', {r: 0, g: 0, b: 0, alpha: 0});
  const result = run('codex-image.mjs', ['--prompt', file('e.txt', 'A stickman.'), '--output', existing, '--dry-run']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /exists/);
});

test('sprite cutter trims cells of a transparent sheet and refuses an opaque one', async () => {
  const out = path.join(tmp, 'sprites');
  const cut = run('sprite-cut.mjs', ['--sheet', await sheet('s.png', {r: 0, g: 0, b: 0, alpha: 0}), '--prefix', 'hero-', '--out', out, '--grid', '2x1', '--pad', '0']);
  assert.equal(cut.status, 0, cut.stderr);
  for (const n of [1, 2]) {
    const meta = await sharp(path.join(out, `hero-${n}.png`)).metadata();
    assert.deepEqual([meta.width, meta.height, meta.hasAlpha], [40, 120, true]);
  }
  const refused = run('sprite-cut.mjs', ['--sheet', await sheet('o.png', {r: 255, g: 255, b: 255, alpha: 1}), '--prefix', 'x', '--out', out]);
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /not a transparent sheet/);
});

test('TTS adapter needs authorization, rejects direction and never prints a key', () => {
  const secret = 'offline-fixture-not-a-real-key';
  const env = {GEMINI_API_KEY_1: secret, GEMINI_TTS_KEY_STATE: path.join(tmp, 'state.json')};
  const text = file('n.txt', 'Hello there.');
  const base = ['--text', text, '--output', path.join(tmp, 'n.wav'), '--model', 'gemini-3.8-flash-tts', '--voice', 'Charon'];
  const blocked = run('gemini-tts.mjs', base, env);
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /Network disabled/);
  assert.match(run('gemini-tts.mjs', [...base, '--direction', 'warm', '--allow-network'], env).stderr, /no style\/direction/);
  const dry = run('gemini-tts.mjs', [...base, '--dry-run'], env);
  const report = JSON.parse(dry.stdout);
  assert.equal(report.network_called, false);
  assert.equal(report.keys[0].slot, 'GEMINI_API_KEY_1');
  const status = run('gemini-tts.mjs', ['--status'], env);
  assert.equal(JSON.parse(status.stdout).keys[0].usable, true);
  for (const result of [blocked, dry, status]) assert.ok(!(result.stdout + result.stderr).includes(secret));
  assert.equal(fs.existsSync(path.join(tmp, 'n.wav.request.json')), false);
});

test('a rate-limited key is reported as blocked until its retry time', () => {
  const state = path.join(tmp, 'blocked.json');
  const env = {GEMINI_API_KEY_1: 'offline-fixture-a', GEMINI_TTS_KEY_STATE: state};
  const fp = JSON.parse(run('gemini-tts.mjs', ['--status'], env).stdout).keys[0].fingerprint;
  fs.writeFileSync(state, JSON.stringify({[fp]: {slot: 'GEMINI_API_KEY_1', blocked_until: Date.now() + 3600000}}));
  const first = JSON.parse(run('gemini-tts.mjs', ['--status'], env).stdout).keys[0];
  assert.equal(first.usable, false);
  assert.ok(first.blocked_until);
});

test('the Skill routes image and voice generation to the installed adapters', () => {
  const skill = read('SKILL.md'), local = read('references/local-providers.md'), runtime = read('references/autopilot-runtime.md');
  assert.match(skill, /references\/local-providers\.md/);
  assert.match(runtime, /local-providers\.md/);
  assert.match(read('references/getting-started.md'), /local-providers\.md/);
  for (const pattern of [/scripts\/codex-image\.mjs/, /scripts\/gemini-tts\.mjs/, /scripts\/sprite-cut\.mjs/, /--opaque/, /No keying/,
    /approval before every call, including test calls/, /Never print a key/, /Only an HTTP 429 moves to the next key/]) assert.match(local, pattern);
});
