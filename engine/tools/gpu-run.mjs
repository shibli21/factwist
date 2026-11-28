// Run any command that draws (a remotion motion test, regress) while holding the graphics-card lock (common.mjs gpuLock).
//   node tools/gpu-run.mjs bunx remotion render src/index.jsx <id> ../videos/NNN-slug/out/test.mp4 --frames=A-B --gl=angle --scale=0.5
import { spawnSync } from 'node:child_process';
import { gpuLock } from './common.mjs';

const [cmd, ...args] = process.argv.slice(2);
await gpuLock(`${cmd} ${args.slice(0, 4).join(' ')}`);
const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(r.status ?? 1);
