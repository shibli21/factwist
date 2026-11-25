// 001: one place, the bridge (places/bridge.js). The dips to cream mark where the time jumps.
import { makeWorld } from '@kit/stage/world.js';
import { buildBridge } from './places/bridge.js';
import timing from './timing.json';

const C = timing.CUT;
export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [buildBridge()],
  joins: [C[5], C[6], C[7]].map((at) => ({ at, type: 'dip', w: 0.4 })),
});
