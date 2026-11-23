// Start a new video from the template.
//   node tools/new-video.mjs 002-wrong-armour        (run from engine/)
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, ROOT } from './common.mjs';

const name = process.argv[2];
if (!/^\d{3}-[a-z0-9-]+$/.test(name || '')) throw new Error('Name it like 002-wrong-armour (number, then a short slug)');
const dir = path.join(ROOT, 'videos', name);
if (fs.existsSync(dir)) throw new Error(`${dir} already exists`);
fs.cpSync(path.join(ENGINE, 'template'), dir, { recursive: true });
const id = name.replace(/^\d{3}-/, '');
const file = path.join(dir, 'video.js');
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll('__ID__', id));
fs.mkdirSync(path.join(dir, 'audio', 'sfx'), { recursive: true });
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
console.log(`Created ${dir} (composition id "${id}")`);
