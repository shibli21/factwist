// Start a new video from the template.
//   node tools/new-video.mjs 016-wrong-armour        (run from engine/)
// The composition id is the folder name without its number ("wrong-armour").
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, ROOT, idOf } from './common.mjs';

const name = process.argv[2];
if (!/^\d{3}-[a-z0-9-]+$/.test(name || '')) throw new Error('Name it like 016-wrong-armour (number, then a short slug)');
const dir = path.join(ROOT, 'videos', name);
if (fs.existsSync(dir)) throw new Error(`${dir} already exists`);
fs.cpSync(path.join(ENGINE, 'template'), dir, { recursive: true });
const legacy = process.argv.includes('--legacy');
if (!legacy) {
  fs.cpSync(path.join(ENGINE, 'template-ricks'), dir, {recursive: true});
}
fs.mkdirSync(path.join(dir, 'audio', 'sfx'), { recursive: true });
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
console.log(`Created ${dir} (composition id "${idOf(name)}")`);
