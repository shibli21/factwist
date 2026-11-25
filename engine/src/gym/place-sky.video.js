// Gym scene: the SKY place of 005-v2 on its own, on the real video's clock (frame numbers equal the video's).
// Its three shots are CUT.s3 to s4 (frames 140 to 270), s12 to s13 (1077 to 1244) and s13 to s14 (1244 to 1317);
// outside them the camera holds the nearest shot's first or last view.
//   bunx remotion still src/index.jsx gym-place-sky out-gym/sky/f1260.png --frame=1260 --gl=angle --log=error   (in engine/)
import { makeShots } from '../kit/toy/camera.js';
import { buildSky } from '../../../videos/005-missing-bullet-holes-v2/places/sky.js';
import { FPS, FRAMES } from '../../../videos/005-missing-bullet-holes-v2/timing.js';

const ORIGIN = [1500, 0, -900]; // not the world origin, to prove the place can sit anywhere

let sky = null, cam = null;
const place = () => (sky ||= buildSky());
function buildWorld() {
  const s = place();
  s.g.position.set(...ORIGIN);
  return { g: s.g, update: (t, cameraPos) => s.update(t, cameraPos) };
}
function cameraAt(t) {
  cam ||= makeShots(place().shots.map((s) => ({ ...s, origin: ORIGIN })));
  return cam.cameraAt(t);
}

export default { id: 'gym-place-sky', look: 'toy', fps: FPS, frames: FRAMES, buildWorld, cameraAt };
