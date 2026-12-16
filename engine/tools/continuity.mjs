// Optional audit for an always-travelling brief. Sample both active cameras in every dissolve.
// Run from engine with bun tools/continuity.mjs NNN-slug [--require-translation].
import { loadScene, sceneFile } from './headless.mjs';
const id = process.argv[2];
if (!id || !sceneFile(id)) throw Error('Supply an existing scene or video slug');
const scene = await loadScene(id);
try {
  const {fps, frames, buildWorld} = scene.v;
  const world = buildWorld();
  const previous = new Map(), afterBlend = [];
  let pairs = 0, stopped = 0, blends = 0, minDistance = Infinity, inBlend = false;
  const details = world.shots.map(s => ({name:s.name, pairs:0, still:0}));
  for (let f=0; f<frames; f++) {
    const t = f/fps;
    const blend = world.blendAt?.(t);
    if (blend) blends++;
    else if (inBlend) afterBlend.push(f);
    inBlend = Boolean(blend);
    const active = blend ? [world.cameraAt(t,blend.out), world.cameraAt(t,blend.in)] : [world.cameraAt(t)];
    for (const camera of active) {
      const {shot, pos, look, fov, focus} = camera;
      if (![...pos.toArray(), ...look.toArray(), fov, focus].every(Number.isFinite))
        throw Error('Invalid camera at frame '+f);
      const last = previous.get(shot);
      if (last?.f === f-1) {
        const d = last.pos.distanceTo(pos);
        minDistance = Math.min(minDistance,d);
        pairs++;
        details[shot].pairs++;
        if (d<1e-7) { stopped++; details[shot].still++; }
      }
      previous.set(shot,{f,pos:pos.clone()});
    }
  }
  console.log(JSON.stringify({id,fps,frames,blendedFrames:blends,firstClearFrames:afterBlend,
    pairs,stationaryPositionPairs:stopped,minDistance,shots:details},null,2));
  if (process.argv.includes('--require-translation') && (stopped || !pairs)) process.exitCode = 1;
} finally {
  scene.done();
}
