// Gemini TTS through OpenRouter: the fallback narrate.py uses when the Gemini keys cannot be used (all rate-limited,
// invalid or out of quota). Paid per request (the user's choice, 2026-11-28).
//   node tools/openrouter-tts.mjs --text request.txt --output voiceover.raw.wav --model gemini-3.8-flash-tts --voice Fenrir
// The key is OPENROUTER_KEY (or OPENROUTER_API_KEY) from the environment or the workspace's .env; it is never printed.
// The answer is 24 kHz 16-bit mono PCM, wrapped here as WAV. Never overwrites; writes <output>.request.json.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { OpenRouter } from '@openrouter/sdk';
import { ROOT } from './common.mjs';

const args = process.argv.slice(2);
const arg = (f) => { const i = args.indexOf(f); if (i < 0 || !args[i + 1]) throw new Error(`Required ${f}`); return args[i + 1]; };
const text = fs.readFileSync(arg('--text'), 'utf8');
const output = path.resolve(arg('--output'));
const model = arg('--model').includes('/') ? arg('--model') : `google/${arg('--model')}`;
const voice = arg('--voice');
const receipt = `${output}.request.json`;
if (fs.existsSync(output)) throw new Error(`${output} exists; inspect it before any retry`);

function key() {
  for (const k of ['OPENROUTER_KEY', 'OPENROUTER_API_KEY']) if (process.env[k]) return process.env[k];
  const env = path.join(ROOT, '.env');
  if (fs.existsSync(env)) for (const line of fs.readFileSync(env, 'utf8').split(/\r?\n/)) {
    const m = /^\s*(OPENROUTER_KEY|OPENROUTER_API_KEY)\s*=\s*"?([^"\s]+)"?/.exec(line);
    if (m) return m[2];
  }
  throw new Error('No OPENROUTER_KEY in the environment or .env');
}

const wav = (pcm, rate = 24000) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

const record = { kind: 'speech', via: 'openrouter', model, voice, requested_at: new Date().toISOString(),
  text_sha256: crypto.createHash('sha256').update(text).digest('hex'), status: 'submitted_or_unknown' };
fs.writeFileSync(receipt, JSON.stringify(record, null, 2));
try {
  const or = new OpenRouter({ apiKey: key() });
  const stream = await or.tts.createSpeech({ speechRequest: { model, input: text, voice, responseFormat: 'pcm', provider: { only: ['google-ai-studio'] } } });
  const chunks = [];
  const reader = stream.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(Buffer.from(value)); }
  const pcm = Buffer.concat(chunks);
  if (pcm.length < 24000 * 2) throw new Error(`only ${pcm.length} bytes of audio returned`);
  fs.writeFileSync(output, wav(pcm), { flag: 'wx' });
  Object.assign(record, { status: 'complete', seconds: +(pcm.length / 48000).toFixed(2) });
  console.log(JSON.stringify({ output, via: 'openrouter', seconds: record.seconds }));
} catch (e) {
  Object.assign(record, { status: 'failed_or_unknown', error: String(e.message || e).slice(0, 600) });
  console.error(record.error);
  process.exitCode = 1;
} finally {
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2));
}
