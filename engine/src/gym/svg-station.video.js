// Gym scenes for the SVG experiment (experiments/svg-env/): the village station, 2:3 like the source pictures.
//   v1: rebuilt from Codex's picture alone     v2: rebuilt to match the user's SVG
//   FACTWIST_ONLY=none bunx remotion still src/index.jsx gym-svg-station-v2 ../experiments/svg-env/v2/station-v2.png --frame=0 --gl=angle
import { makeWorld } from '../kit/stage/world.js';
import { buildStation as v1 } from '../../../experiments/svg-env/v1/station.js';
import { buildStation as v2 } from '../../../experiments/svg-env/v2/station.js';

const scene = (id, build) => ({ id, look: 'toy', fps: 30, frames: 120, width: 1024, height: 1536, buildWorld: () => makeWorld({ look: 'toy', places: [build()] }) });

export const stationV1 = scene('gym-svg-station-v1', v1);
export const stationV2 = scene('gym-svg-station-v2', v2);
