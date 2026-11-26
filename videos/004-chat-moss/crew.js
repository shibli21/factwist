// 004's people (one look per person, used in every place) and the one action the kit lacks: sinking into the bog.
import { defineAction, ease } from '@kit/actor/timeline.js';

// George Stephenson: green coat, white cravat, grey side hair; a black topper outdoors.
export const STEPHENSON = { costume: { kind: 'suit', jacket: '#3d6a45', shirt: '#f4efe2', tie: '#efe8d8', square: '#e3b23a' }, hair: 'side', hairColor: '#8f8a86', hat: 'topper', hatOpt: { band: '#2a2420' } };
export const STEPHENSON_IN = { ...STEPHENSON, hat: undefined }; // indoors, hat off
// Francis Giles, the rival engineer: plum coat, gold pin, ginger hair, glasses
export const GILES = { costume: { kind: 'suit', jacket: '#6a2f4a', tie: '#e9dcc0', pin: '#f2b24a' }, hair: 'side', hairColor: '#b0592e', glasses: true, moustache: true };
// committee members and company directors: dark coats, toppers outdoors
export const MEMBER = [
  { costume: { kind: 'suit', jacket: '#2f3b5c', tie: '#efe8d8' }, hair: 'side', hairColor: '#d9d4cc' },
  { costume: { kind: 'suit', jacket: '#4a3a2c', tie: '#c44140' }, hair: 'short', hairColor: '#3a2a22', moustache: true },
  { costume: { kind: 'suit', jacket: '#24343a', tie: '#efe8d8' }, hair: 'bald', glasses: true },
  { costume: { kind: 'suit', jacket: '#55404a', tie: '#1981a0' }, hair: 'side', hairColor: '#6a4a2a' },
];
export const DIRECTOR = MEMBER.map((m, i) => ({ ...m, hat: 'topper', hatOpt: { color: ['#1d1c24', '#3a2e28', '#22262e', '#2e2230'][i], band: ['#7c2530', '#2a2420', '#3a4c7c', '#2a2420'][i] } }));
// navvies: shirt sleeves, waistcoats drawn as overalls, caps and kerchiefs
export const NAVVY = [
  { costume: { kind: 'overalls', denim: '#7a5a3a', shirt: '#efe6cf', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#5a4a3a', band: '#3a2a22' }, hairColor: '#4a3020' },
  { costume: { kind: 'overalls', denim: '#46607a', shirt: '#e9d9b8', kerchief: '#e3b23a' }, hat: 'cap', hatOpt: { color: '#3a3a44', band: '#2a2420' }, hairColor: '#2b2420', moustache: true },
  { costume: { kind: 'overalls', denim: '#5f6a3a', shirt: '#f1ece0', kerchief: '#1981a0' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#7a4a2a' },
  { costume: { kind: 'plain', color: '#a8573a', button: '#efe6cf' }, hat: 'cap', hatOpt: { color: '#4a4036', band: '#2a2420' }, hairColor: '#3a2a22', scarf: '#e3b23a' },
];
// John Dixon, the resident engineer who slipped off the plank: blue coat and a fedora-shaped felt hat
export const DIXON = { costume: { kind: 'suit', jacket: '#2f5d8a', tie: '#e3b23a' }, hair: 'side', hairColor: '#5a3a22', hat: 'fedora', hatOpt: { color: '#4a3a30', band: '#2a2420' } };
// locals who laughed at the works
export const LOCAL = [
  { costume: { kind: 'plain', color: '#7b8a4a' }, hat: 'cap', hatOpt: { color: '#5a5040' }, hairColor: '#6a4a2a', moustache: true },
  { costume: { kind: 'plain', color: '#b0784a' }, hat: 'cap', hatOpt: { color: '#3f4a5a' }, hairColor: '#2b2420' },
];

// sinkInto({ depth, dur, flail, at })   the bog gives way: the actor goes down `depth` metres over `dur` seconds,
// arms thrown up and flailing, legs splayed (they are under the surface, hidden by the ground). Stays down.
defineAction('sinkInto', (cur, o = {}) => {
  cur.base({
    blendIn: 0.08,
    init(s0) {
      this.s0 = { ...s0 };
      this.dur = o.dur ?? 0.6;
      this.depth = o.depth ?? 0.5;
    },
    root(lt) {
      const k = ease(lt / this.dur), bob = lt > this.dur ? 0.02 * Math.sin((lt - this.dur) * 5) : 0;
      return { ...this.s0, y: this.s0.y - this.depth * k + bob };
    },
    pose(lt, P, role) {
      const spec = role.spec, arm = spec.armUp + spec.armLo, shY = spec.hipY + spec.shoulder[1], sx = spec.shoulder[0];
      const fl = o.flail ?? 1, w = Math.min(1, lt / 0.18);
      for (const [s, sg] of [['L', 1], ['R', -1]]) {
        const wav = Math.sin(lt * 11 + (s === 'L' ? 0 : 1.7)) * fl;
        P['hand' + s] = [sg * (sx + arm * (0.5 + 0.12 * wav)) * w + sg * sx * (1 - w) * 0.3, shY + P.hip + arm * (0.35 + 0.28 * w + 0.1 * wav), arm * 0.18];
        P['pole' + s] = [sg, -0.3, -0.3];
        P['foot' + s] = [sg * spec.stance * 1.4, 0, (s === 'L' ? 0.15 : -0.1) * spec.legLen];
      }
      P.pitch = -0.06 + 0.04 * Math.sin(lt * 7);
      P.roll = 0.05 * Math.sin(lt * 5.5);
      P._face = 'shock';
    },
  });
});

export { ease };
