// Shared by the tools: find a video folder and its composition id.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = path.resolve(ENGINE, '..');

export function findVideo(name) {
  if (!name) throw new Error('Give a video folder name, e.g. 001-break-step');
  const dir = path.join(ROOT, 'videos', name);
  const file = path.join(dir, 'video.js');
  if (!fs.existsSync(file)) throw new Error(`No video.js in ${dir}`);
  const id = /id:\s*['"]([^'"]+)['"]/.exec(fs.readFileSync(file, 'utf8'))?.[1];
  if (!id) throw new Error(`No id found in ${file}`);
  fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
  return { dir, id };
}
