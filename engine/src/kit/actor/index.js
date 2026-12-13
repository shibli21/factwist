// The animation framework, in one import. A place needs nothing else to cast and direct its people:
//
//   import { makeCast, makeStickman } from '@kit/actor';
//   const cast = makeCast(g);                                   // actors are put on the place's group
//   const wald = cast.add('wald', makeStickman({ hair: 'side' }), { at: [1, 0, 2], yaw: 0.6 });
//   wald.at(W.wald).walkTo([4, 0, 2]).then.sit({ seat: 0.55 });
//   ...in update(t):  cast.update(t)
//
// Every action in actions.js is loaded here, so it is always available on a cue. Add a missing action there, once.
// Inside: core.js (rig, two-bone IK, pose blending), timeline.js (cues -> pose at any t), contact.js (limbs meet the set), face.js, outfit.js (hats, hair,
// beards, costumes, sleeves) over wardrobe.js (costume drawings, older hats, glasses), skins/.
import './actions.js';
import './gags.js';

export { makeCast, GRIP, ease, back, antic } from './timeline.js';
export { ACTION_NAMES } from './actions.js';
export { GAG_NAMES } from './gags.js';
export { makeRicksActor, RICKS_ROLES } from './skins/ricks.js';
export { makeStickman } from './skins/stick.js';
export { makeTinRobot } from './skins/tin.js';
export { blendPose, restPose, legArc } from './core.js';
export { makeContact } from './contact.js';
export { EXPR } from './face.js';
export { groundMax, boxGround, rampGround, stairsGround, groundFromMeshes } from './ground.js';
export { VALID_STICKMAN, validateStickmanOpt } from './validate.js';
export { makeCrowd } from './crowd.js';
