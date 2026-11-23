#!/usr/bin/env node
// Gemini API TTS command-line adapter (local addition to the Skill). Use this for
// narration instead of `gemini-media.mjs speech`, which only accepts raw PCM and
// discards the audio/wav that newer TTS models return, after the request was made.
//
// Usage:
//   node scripts/gemini-tts.mjs --text narration.txt --output narration.wav \
//     --model gemini-3.8-flash-tts --voice Charon --allow-network
//   node scripts/gemini-tts.mjs --status          (key slots and rate-limit state, no network)
//   node scripts/gemini-tts.mjs --text t.txt --output o.wav --model M --voice V --dry-run
//
// - Keys: GEMINI_API_KEY_1..N (then GEMINI_API_KEY), read from the process
//   environment or, on Windows, the user environment. Requires --allow-network.
// - One request per key; only an HTTP 429 moves on to the next key. A key that
//   returns 429 is skipped until its retry time, tracked by fingerprint (never
//   the key) in ~/.gemini-tts-key-state.json.
// - Never overwrites; writes <output>.request.json with the key slot used.
// - Sends only the exact text and the named voice (no style/direction).
// - PCM (audio/L16, audio/pcm) is wrapped to WAV; any other native audio format
//   is saved alongside as-is and converted to 24 kHz mono WAV with ffmpeg.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import {spawnSync} from 'node:child_process';

const args = process.argv.slice(2);
const value = flag => args[args.indexOf(flag) + 1];
const required = flag => {
  if (!args.includes(flag) || !value(flag) || value(flag).startsWith('--')) throw new Error(`Required ${flag}`);
  return value(flag);
};

const wav = (pcm, rate, channels = 1, bits = 16) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * channels * bits / 8, 28); h.writeUInt16LE(channels * bits / 8, 32);
  h.writeUInt16LE(bits, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

const envVar = name => {
  if (process.env[name]) return process.env[name];
  if (process.platform !== 'win32') return '';
  const r = spawnSync('powershell.exe', ['-NoProfile', '-Command', `[Environment]::GetEnvironmentVariable('${name}','User')`], {encoding: 'utf8'});
  return (r.stdout ?? '').trim();
};
const loadKeys = () => {
  const keys = [];
  for (let i = 1; i <= 20; i++) { const k = envVar(`GEMINI_API_KEY_${i}`); if (k) keys.push({slot: `GEMINI_API_KEY_${i}`, key: k}); }
  const base = envVar('GEMINI_API_KEY');
  if (base) keys.push({slot: 'GEMINI_API_KEY', key: base});
  const seen = new Set();
  return keys.filter(k => !seen.has(k.key) && seen.add(k.key)).map(k => ({...k, fp: crypto.createHash('sha256').update(k.key).digest('hex').slice(0, 12)}));
};
const stateFile = process.env.GEMINI_TTS_KEY_STATE ?? path.join(os.homedir(), '.gemini-tts-key-state.json');
const readState = () => { try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch { return {}; } };
const retryMs = msg => {
  const m = msg.match(/retry in (?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?/i);
  if (!m || !(m[1] || m[2] || m[3])) return 60000;
  return ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000;
};
// Slot names and fingerprints only; a key value is never returned or printed.
const keyStatus = keys => {
  const state = readState(), now = Date.now();
  return keys.map(k => {
    const until = state[k.fp]?.blocked_until;
    return {slot: k.slot, fingerprint: k.fp, usable: !(until > now), blocked_until: until > now ? new Date(until).toISOString() : null};
  });
};

const extFor = mime => ({'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3',
  'audio/ogg': 'ogg', 'audio/opus': 'opus', 'audio/flac': 'flac', 'audio/aac': 'aac', 'audio/webm': 'webm'})[mime.split(';')[0].trim().toLowerCase()] ?? 'bin';

async function main() {
  if (args.includes('--direction')) throw new Error('Named voice only; no style/direction instructions');
  if (args.includes('--status')) {
    console.log(JSON.stringify({status: 'key-status', network_called: false, keys: keyStatus(loadKeys()),
      note: 'Key presence is not quota verification'}, null, 2));
    return;
  }
  const dryRun = args.includes('--dry-run');
  if (!dryRun && !args.includes('--allow-network')) throw new Error('Network disabled; pass --allow-network only after the user authorized this generation');
  const keys = loadKeys();
  if (!keys.length) throw new Error('Set GEMINI_API_KEY_1..N or GEMINI_API_KEY in the environment');
  const model = required('--model');
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) throw new Error('Invalid model ID');
  const voice = required('--voice');
  const output = path.resolve(required('--output'));
  if (!/\.wav$/i.test(output)) throw new Error('--output must be a .wav path');
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) throw new Error('Output or prior receipt exists; inspect it before any retry');
  const text = fs.readFileSync(path.resolve(required('--text')), 'utf8');
  if (!text.trim()) throw new Error('Text file is empty');

  if (dryRun) {
    console.log(JSON.stringify({status: 'dry-run', network_called: false, model, voice, output,
      characters: text.length, text_sha256: crypto.createHash('sha256').update(text).digest('hex'), keys: keyStatus(keys)}, null, 2));
    return;
  }

  fs.mkdirSync(path.dirname(output), {recursive: true});
  const record = {kind: 'speech', model, voice, requested_at: new Date().toISOString(), request_id: crypto.randomUUID(),
    text_sha256: crypto.createHash('sha256').update(text).digest('hex'), status: 'submitted_or_unknown', attempts: []};
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2), {flag: 'wx'});
  try {
    const state = readState();
    const now = Date.now();
    const usable = keys.filter(k => !(state[k.fp]?.blocked_until > now));
    if (!usable.length) throw new Error(`All ${keys.length} keys are rate-limited; earliest reset ${new Date(Math.min(...keys.map(k => state[k.fp].blocked_until))).toISOString()}`);
    let response;
    for (const k of usable) {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': k.key},
        body: JSON.stringify({contents: [{role: 'user', parts: [{text}]}],
          generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voice}}}}}),
        signal: AbortSignal.timeout(180000),
      });
      if (response.ok) { record.attempts.push({slot: k.slot, fp: k.fp, status: 200}); record.key_slot = k.slot; break; }
      const body = await response.text();
      const msg = (() => { try { return JSON.parse(body).error?.message ?? ''; } catch { return ''; } })();
      record.attempts.push({slot: k.slot, fp: k.fp, status: response.status});
      if (response.status !== 429) throw new Error(`Provider HTTP ${response.status} (${k.slot})${msg ? `: ${msg.slice(0, 1200)}` : ''}`);
      const st = readState();
      st[k.fp] = {slot: k.slot, blocked_until: Date.now() + retryMs(msg), reason: msg.match(/metric: ([^,]+)/)?.[1] ?? '429'};
      fs.writeFileSync(stateFile, JSON.stringify(st, null, 2));
      record.last_429 = msg.slice(0, 600);
    }
    if (!response.ok) throw new Error(`Provider HTTP 429 on all usable keys: ${record.last_429 ?? ''}`);
    const data = await response.json();
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const payload = parts.map(p => p.inlineData ?? p.inline_data).find(p => p?.mimeType?.startsWith('audio/'));
    if (!payload?.data) throw new Error('No audio payload returned');
    record.native_mime = payload.mimeType;
    record.usage = data.usageMetadata;
    const bytes = Buffer.from(payload.data, 'base64');
    if (/^audio\/(?:L16|pcm)/i.test(payload.mimeType)) {
      const rate = Number(payload.mimeType.match(/rate=(\d+)/)?.[1] ?? 24000);
      fs.writeFileSync(output, wav(bytes, rate), {flag: 'wx'});
    } else {
      const native = output.replace(/\.wav$/i, `.native.${extFor(payload.mimeType)}`);
      fs.writeFileSync(native, bytes, {flag: 'wx'});
      record.native_file = native;
      const ff = spawnSync(process.env.FFMPEG ?? 'ffmpeg', ['-v', 'error', '-n', '-i', native, '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', output], {encoding: 'utf8'});
      if (ff.status !== 0) throw new Error(`ffmpeg conversion failed: ${(ff.stderr ?? '').slice(0, 300)}`);
    }
    Object.assign(record, {status: 'complete', output, sha256: crypto.createHash('sha256').update(fs.readFileSync(output)).digest('hex')});
  } catch (e) { record.status = 'failed_or_unknown'; record.error = e.message; throw e; }
  finally { fs.writeFileSync(receipt, JSON.stringify(record, null, 2)); }
  console.log(JSON.stringify({output, native_mime: record.native_mime, key_slot: record.key_slot}));
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
